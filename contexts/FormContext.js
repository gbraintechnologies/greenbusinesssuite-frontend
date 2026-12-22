import React, { createContext, useEffect, useRef, useState } from "react";

export const FormContext = createContext();

// services and query
import services from "@/services";
import { useQueryClient } from "@tanstack/react-query";

//toast
import { toast } from "sonner";

const UserFromLS =
  typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("form") || null)
    : null;

const HISTORY_LIMIT = 40;

const cloneForm = (value) =>
  value ? JSON.parse(JSON.stringify(value)) : value;

const collectSectionIds = (form) =>
  new Set(
    (form?.formSections ?? [])
      .map((section) => section?.id)
      .filter(Boolean)
  );

const collectFieldIds = (form) => {
  const ids = new Set();
  (form?.formSections ?? []).forEach((section) => {
    (section?.formFields ?? []).forEach((field) => {
      if (field?.id) ids.add(field.id);
    });
  });
  return ids;
};

export const FormProvider = ({ children }) => {
  const [form, setForm] = useState(UserFromLS);
  // view
  const [view, setView] = useState("builder");
  // layout
  const [formLayout, setFormLayout] = useState(form?.layout);

  const [isFormUpdating, setIsFormUpdating] = useState(false);

  // loaders for updates
  const [loadingSection, setLoadingSection] = useState(false);
  const [loadingField, setLoadingField] = useState(false);

  const [activeField, setActiveField] = useState(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const queryClient = useQueryClient();
  const formRef = useRef(form);
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const applyingHistoryRef = useRef(false);
  const selectedFormIdRef = useRef(form?.id ?? null);
  const fieldHistoryTimerRef = useRef(null);
  const pendingFieldSnapshotRef = useRef(null);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  const syncHistoryFlags = () => {
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  };

  const resetHistory = () => {
    pastRef.current = [];
    futureRef.current = [];
    pendingFieldSnapshotRef.current = null;
    if (fieldHistoryTimerRef.current) {
      clearTimeout(fieldHistoryTimerRef.current);
      fieldHistoryTimerRef.current = null;
    }
    syncHistoryFlags();
  };

  const flushPendingFieldHistory = () => {
    if (fieldHistoryTimerRef.current) {
      clearTimeout(fieldHistoryTimerRef.current);
      fieldHistoryTimerRef.current = null;
    }
    if (pendingFieldSnapshotRef.current) {
      const snapshot = pendingFieldSnapshotRef.current;
      pendingFieldSnapshotRef.current = null;
      if (!applyingHistoryRef.current && snapshot?.id) {
        pastRef.current = [...pastRef.current, cloneForm(snapshot)].slice(
          -HISTORY_LIMIT
        );
        futureRef.current = [];
      }
    }
  };

  const pushHistory = (snapshot) => {
    flushPendingFieldHistory();
    if (applyingHistoryRef.current || !snapshot?.id) return;
    pastRef.current = [...pastRef.current, cloneForm(snapshot)].slice(
      -HISTORY_LIMIT
    );
    futureRef.current = [];
    syncHistoryFlags();
  };

  function isEmpty(obj) {
    if (obj !== null) {
      return Object.keys(obj).length === 0 && obj?.constructor === Object;
    }
  }

  const invalidateFormQueries = (formId) => {
    queryClient.invalidateQueries({
      queryKey: ["form"],
    });
    if (formId) {
      queryClient.invalidateQueries({
        queryKey: ["form", formId],
      });
    }
    queryClient.invalidateQueries({
      queryKey: ["all forms"],
    });
    queryClient.invalidateQueries({
      queryKey: ["unassigned forms"],
    });
  };

  const refreshForm = async (formId) => {
    const res = await services.getFormByIdRaw(formId);
    setForm(res.data);
    formRef.current = res.data;
    invalidateFormQueries(formId);
    return res.data;
  };

  // UPDATE REMOTE FORM FIRST
  const updateRemoteForm = (updatedForm, options = {}) => {
    if (!updatedForm?.id) return Promise.resolve();
    if (!options.skipHistory) {
      pushHistory(formRef.current);
    }
    return services
      .updateForm({ ...updatedForm, updatedOn: new Date() })
      .then((res) => {
        setForm(res.data);
        formRef.current = res.data;
        setLoadingField(false);
        setLoadingSection(false);
        invalidateFormQueries(updatedForm.id);
        toast.dismiss();
        setIsFormUpdating(false);
        return res.data;
      })
      .catch((e) => {
        toast.dismiss();
        setIsFormUpdating(false);
        setLoadingField(false);
        setLoadingSection(false);
        console.log("error updating remote form:", e);
        return null;
      });
  };

  const persistSnapshot = async (snapshot) => {
    const current = formRef.current;
    if (!snapshot?.id || !current?.id) return;

    setIsFormUpdating(true);

    const currentSectionIds = collectSectionIds(current);
    const targetSectionIds = collectSectionIds(snapshot);
    const currentFieldIds = collectFieldIds(current);
    const targetFieldIds = collectFieldIds(snapshot);

    const fieldsToDelete = [...currentFieldIds].filter(
      (id) => !targetFieldIds.has(id)
    );
    const sectionsToDelete = [...currentSectionIds].filter(
      (id) => !targetSectionIds.has(id)
    );

    for (const fieldId of fieldsToDelete) {
      try {
        await services.deleteFormField(fieldId);
      } catch (e) {
        console.log("error deleting field during history restore", e);
      }
    }

    for (const sectionId of sectionsToDelete) {
      try {
        await services.deleteSection(sectionId);
      } catch (e) {
        console.log("error deleting section during history restore", e);
      }
    }

    const remainingSectionIds = new Set(
      [...currentSectionIds].filter((id) => targetSectionIds.has(id))
    );
    const remainingFieldIds = new Set(
      [...currentFieldIds].filter((id) => targetFieldIds.has(id))
    );

    const restored = {
      ...snapshot,
      formSections: (snapshot.formSections ?? []).map((section) => {
        const sectionExists =
          section?.id && remainingSectionIds.has(section.id);
        return {
          ...section,
          id: sectionExists ? section.id : null,
          form: sectionExists ? section.form : undefined,
          formFields: (section.formFields ?? []).map((field) => ({
            ...field,
            id:
              field?.id && remainingFieldIds.has(field.id) ? field.id : null,
          })),
        };
      }),
    };

    await services.updateForm({ ...restored, updatedOn: new Date() });
    await refreshForm(snapshot.id);
    setIsFormUpdating(false);
    setLoadingField(false);
    setLoadingSection(false);
  };

  const undoFormChange = async () => {
    flushPendingFieldHistory();
    syncHistoryFlags();
    if (!pastRef.current.length || !formRef.current?.id || isFormUpdating) {
      return;
    }
    const previous = pastRef.current.pop();
    futureRef.current = [...futureRef.current, cloneForm(formRef.current)];
    applyingHistoryRef.current = true;
    syncHistoryFlags();
    try {
      await persistSnapshot(previous);
      toast.success("Change undone");
    } catch (e) {
      pastRef.current = [...pastRef.current, previous];
      futureRef.current = futureRef.current.slice(0, -1);
      syncHistoryFlags();
      setIsFormUpdating(false);
      toast.error("Could not undo the last change");
      console.log("error undoing form change", e);
    } finally {
      applyingHistoryRef.current = false;
    }
  };

  const redoFormChange = async () => {
    flushPendingFieldHistory();
    if (!futureRef.current.length || !formRef.current?.id || isFormUpdating) {
      return;
    }
    const next = futureRef.current.pop();
    pastRef.current = [...pastRef.current, cloneForm(formRef.current)];
    applyingHistoryRef.current = true;
    syncHistoryFlags();
    try {
      await persistSnapshot(next);
      toast.success("Change reapplied");
    } catch (e) {
      futureRef.current = [...futureRef.current, next];
      pastRef.current = pastRef.current.slice(0, -1);
      syncHistoryFlags();
      setIsFormUpdating(false);
      toast.error("Could not redo the last change");
      console.log("error redoing form change", e);
    } finally {
      applyingHistoryRef.current = false;
    }
  };

  // for syncing with the server
  useEffect(() => {
    if (!form?.id) return;
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.includes("/forms/builder")
    ) {
      return;
    }
    setForm((prev) => ({ ...prev, layout: formLayout }));
    updateRemoteForm({ ...form, layout: formLayout }, { skipHistory: true });
  }, [formLayout]);

  // form stuff
  const selectForm = (data) => {
    if (data?.id && selectedFormIdRef.current !== data.id) {
      selectedFormIdRef.current = data.id;
      resetHistory();
    }
    setForm(data);
  };

  const updateIsTemplate = (isTemplate) => {
    setForm((prev) => ({ ...prev, isTemplate: isTemplate }));
    updateRemoteForm({ ...form, isTemplate: isTemplate });
  };

  const updateRedirectUrl = (redirectUrl) => {
    setForm((prev) => ({ ...prev, redirectUrl: redirectUrl }));
    updateRemoteForm({ ...form, redirectUrl: redirectUrl });
    setTimeout(() => {
      toast.success("Redirect URL Set successfully");
    }, 1000);
  };

  const updateIsAnonymous = (isAnonymous) => {
    setForm((prev) => ({ ...prev, isAnonymous: isAnonymous }));
    updateRemoteForm({ ...form, isAnonymous: isAnonymous });
  };

  const updateAllowMultipleResponses = (allowMultipleResponses) => {
    setForm((prev) => ({ ...prev, multipleForms: allowMultipleResponses }));
    updateRemoteForm({ ...form, multipleForms: allowMultipleResponses });
  };

  const updateActiveField = (section, data) => {
    if (form != {}) {
      const currentField = (formRef.current?.formSections ?? [])
        .flatMap((item) => item?.formFields ?? [])
        .find((field) => field?.id === data?.id);
      const fieldChanged =
        JSON.stringify(currentField ?? null) !== JSON.stringify(data ?? null);

      if (fieldChanged && !applyingHistoryRef.current) {
        if (!pendingFieldSnapshotRef.current) {
          pendingFieldSnapshotRef.current = cloneForm(formRef.current);
        }
        if (fieldHistoryTimerRef.current) {
          clearTimeout(fieldHistoryTimerRef.current);
        }
        fieldHistoryTimerRef.current = setTimeout(() => {
          flushPendingFieldHistory();
          syncHistoryFlags();
        }, 700);
      }

      services
        .updateFormField({ ...data, updatedOn: new Date() })
        .then((res) => {
          // setForm(res.data);
          setLoadingField(false);
          setLoadingSection(false);
          services
            .getFormByIdRaw(form.id)
            .then((res) => {
              setForm(res.data);
              queryClient.invalidateQueries({
                queryKey: ["form", form?.id],
              });
            })
            .catch((e) => {
              console.log("error getting updated form", e);
            });

          toast.dismiss();
        })
        .catch((e) => {
          toast.dismiss();
          // toast.error("Error occured");
          console.log("error updating remote form:", e);
        });
    }
  };

  const updateNameAndDescription = (data) => {
    return updateRemoteForm({ ...form, ...data });
  };

  const removeForm = () => {
    setForm(null);
    resetHistory();
  };

  // sections
  const addFormSection = (data) => {
    setLoadingSection(true);
    updateRemoteForm({
      ...form,
      formSections: [
        ...form.formSections,
        { ordering: form.formSections.length, ...data },
      ],
    });
  };

  // deadline
  const updateDeadline = (date) => {
    updateRemoteForm({
      ...form,
      deadline: new Date(date),
    });
  };

  const updateServiceCategory = (serviceCategory) => {
    setForm((prev) => ({ ...prev, serviceCategory }));
    updateRemoteForm({ ...form, serviceCategory });
  };

  const updateThumbnail = (thumbnailUrl) => {
    setForm((prev) => ({ ...prev, thumbnailUrl }));
    updateRemoteForm({ ...form, thumbnailUrl });
  };

  const updateFormSectionsOrdering = (sections) => {
    setIsFormUpdating(true);
    updateRemoteForm({
      ...form,
      formSections: [...sections],
    });
  };

  const updateSection = (data) => {
    // setLoadingField(true);
    let sections = form?.formSections;
    //
    let tempSections = [];
    for (let i = 0; i < sections.length; i++) {
      //
      if (sections[i]?.id === data.id) {
        tempSections.push(data);
      } else {
        tempSections.push(sections[i]);
      }
    }

    // update form
    return updateRemoteForm({
      ...form,
      formSections: tempSections,
    });
    // setForm((prev) => ({
    //   ...prev,
    //   formSections: tempSections,
    // }));
  };

  const removeSection = (data) => {
    setLoadingSection(true);
    pushHistory(formRef.current);

    // let tempFormSections = form?.formSections;

    // let indexSection = tempFormSections?.indexOf(data);

    // if (indexSection !== -1) {
    //   tempFormSections[indexSection] = {
    //     ...data,
    //     isDeleted: true,
    //     deletedOn: new Date(),
    //   };
    // }
    toast.info("Deleting section...");
    services
      .deleteSection(data?.id)
      .then((res) => {
        toast.dismiss();
        toast.success("Section deleted");
        setLoadingSection(false);
        queryClient.invalidateQueries({
          queryKey: ["form", form?.id],
        });
        services
          .getFormByIdRaw(form?.id)
          .then((res) => {
            setForm(res?.data);
            setLoadingSection(false);
          })
          .catch((e) => {
            toast.error("Error occured retriving updated form");
            console.log("error getting form");
          });
      })
      .catch((e) => {
        toast.error("Error deleting form section");
        console.log("error deleting section", e);
        setLoadingSection(false);
      });
  };

  // fields
  const addFormField = (section, data) => {
    setLoadingField(true);
    let sections = form?.formSections;
    //
    let tempSections = [];
    for (let i = 0; i < sections.length; i++) {
      //
      if (sections[i]?.id === section.id) {
        // add new element to sections
        tempSections.push({
          ...section,
          formFields: [
            ...section?.formFields,
            { ...data, ordering: section?.formFields?.length },
          ],
        });
      } else {
        tempSections.push(sections[i]);
      }
    }

    // update form
    updateRemoteForm({
      ...form,
      formSections: tempSections,
    });
    // setForm((prev) => ({
    //   ...prev,
    //   formSections: tempSections,
    // }));
  };

  // update LS FORM
  useEffect(() => {
    localStorage.setItem("form", JSON.stringify(form));
  }, [form]);

  useEffect(() => {
    return () => {
      if (fieldHistoryTimerRef.current) {
        clearTimeout(fieldHistoryTimerRef.current);
      }
    };
  }, []);

  return (
    <FormContext.Provider
      value={{
        form,
        loadingField,
        isFormUpdating,
        setIsFormUpdating,
        loadingSection,
        updateNameAndDescription,
        removeSection,
        updateSection,
        activeField,
        setActiveField,
        updateActiveField,
        updateAllowMultipleResponses,
        view,
        setView,
        updateRedirectUrl,
        updateFormSectionsOrdering,
        selectForm,
        addFormSection,
        updateIsAnonymous,
        removeForm,
        addFormField,
        formLayout,
        setFormLayout,
        updateIsTemplate,
        updateDeadline,
        updateServiceCategory,
        updateThumbnail,
        canUndo,
        canRedo,
        undoFormChange,
        redoFormChange,
        recordFormHistory: () => pushHistory(formRef.current),
      }}
    >
      {children}
    </FormContext.Provider>
  );
};
