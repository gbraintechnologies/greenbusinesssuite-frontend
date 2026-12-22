"use client";

import services from "@/services";
import { useQuery } from "@tanstack/react-query";
import React, { use } from "react";
import FormSection from "@/app/[tenantId]/admin/forms/preview/components/FormSectionCompany";

import { IoIosArrowBack } from "react-icons/io";
import { useRouter } from "next/navigation";
import { BsEye } from "react-icons/bs";

function PreviewForm(props: any) {
  const params: any = use(props.params);
  const formId = params.formId;
  const router = useRouter();

  const { data: formData, isLoading } = useQuery({
    queryKey: ["form", formId],
    queryFn: services.getFormByIdDefault(formId),
    enabled: Boolean(formId),
  });

  return (
    <div className="bg-gray-50 pb-16">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 pt-6 sm:gap-7 sm:px-8 sm:pt-10">
        <button
          className="my-3 flex items-center gap-2 text-sm"
          onClick={() => {
            if (formId) {
              router.push(`/forms/builder/${formId}`);
              return;
            }
            router.back();
          }}
        >
          <IoIosArrowBack size={12} /> Back to builder
        </button>

        <div className="inline-block rounded-full bg-blue-100 px-5 py-2 text-sm text-blue-900">
          <div className="flex items-center gap-2">
            <BsEye />
            <span className="font-semibold">
              Previewing {formData?.name ?? "form"}
            </span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex w-full flex-col gap-3">
          <div>
            <div className="mx-auto mt-10 h-10 w-[90%] animate-pulse rounded-xl bg-gray-200 sm:w-[70%]"></div>
            <div className="mx-auto mt-2 h-[20rem] w-[90%] animate-pulse rounded-xl bg-gray-200 sm:w-[70%]"></div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen w-full">
          <div className="mx-auto w-[92%] sm:w-[70%]">
            <div className="mb-6 mt-6 rounded-xl bg-white p-5 shadow-sm">
              <h1 className="text-2xl font-semibold text-slate-900">
                {formData?.name}
              </h1>
              {formData?.description ? (
                <p className="mt-2 text-sm font-light text-slate-600">
                  {formData.description}
                </p>
              ) : null}
            </div>
            {formData?.formSections
              ?.filter((item: any) => !item.isDeleted)
              .sort((a: any, b: any) => (a?.ordering ?? 0) - (b?.ordering ?? 0))
              .map((section: any) => {
                const visibleSection = {
                  ...section,
                  formFields: (section?.formFields ?? [])
                    .filter((field: any) => !field?.isDeleted)
                    .sort(
                      (a: any, b: any) => (a?.ordering ?? 0) - (b?.ordering ?? 0)
                    ),
                };
                return (
                  <div
                    style={{ scrollMarginTop: "5rem" }}
                    id={section?.id}
                    key={section?.id}
                    className="mb-10 w-full rounded-lg"
                  >
                    <FormSection viewOnly={true} section={visibleSection} />
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

export default PreviewForm;
