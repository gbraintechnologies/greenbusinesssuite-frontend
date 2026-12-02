"use client";

import { Field, Form, Formik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import * as Yup from "yup";
import { toast } from "sonner";
import services from "@/services";

// @ts-ignore
import "./index.css";
import FormikControl from "@/components/Formik/FormikControl";
import { getStyles } from "@/components/Formik/formHelpers";
import { IoIosArrowBack } from "react-icons/io";
import { RequiredMarker, ShowError } from "@/components/Formik/formHelpers";
import Border from "@/components/Border/Border";

const CreateCompany = () => {
  // state for handling the submitting state
  const [submitting, setSubmitting] = useState<boolean>(false);

  const router = useRouter();

  const companySchema = Yup.object().shape({
    companyName: Yup.string().min(5).required("Company name is required"),
    industry: Yup.string().required("Industry is required"),
    companyAddress: Yup.string().required("Address is required"),
    primaryContactName: Yup.string().required(
      "Contact Persion name is required"
    ),
    primaryContactEmail: Yup.string()
      .email()
      .required("Contact Persion email is required"),
    primaryContactPhoneNumber: Yup.string().required(
      "Contact Persion phone number is required"
    ),
    description: Yup.string().required("Company description is required"),
    primaryCurrency: Yup.string().required("Currency is required"),
    adminFirstName: Yup.string().required("Admin first name is required"),
    adminLastName: Yup.string().required("Admin last name is required"),
    adminEmail: Yup.string().email().required("Admin email is required"),
    adminPhone: Yup.string().required("Admin phone number is required"),
    country: Yup.string().required("Country is required"),
    region: Yup.string().required("Region is required"),
  });

  const initialValues: any = {
    companyName: "",
    description: "",
    primaryContactName: "",
    primaryContactEmail: "",
    primaryContactPhoneNumber: "",
    companyLogo: "",
    companyAddress: "",
    companyDigitalAddress: "",
    industry: "",
    companyMerchantMomoNumber: "",
    companyBankName: "",
    taxId: "",
    primaryCurrency: "",
    adminFirstName: "",
    adminLastName: "",
    adminEmail: "",
    adminPhone: "",
    country: "",
    region: "",
    brandColor: "#0F766E",
    logoUrl: "",
  };

  const createCompany = async (values: any, reset: any) => {
    setSubmitting(true);

    try {
      const res = await services.createCompany({
        data: {
          ...values,
          status: "ACTIVE",
          companyLogo: values.logoUrl || "",
        },
      });
      const identifier =
        res?.data?.companyIdentifier ?? res?.data?.company_identifier;
      const companyId = res?.data?.id;
      if (companyId && identifier && (values.brandColor || values.logoUrl)) {
        await services.createCompanyBranding(
          companyId,
          identifier,
          values.logoUrl || "",
          values.brandColor || "#0F766E",
          values.companyName
        );
      }
      toast.success(
        identifier
          ? `Company created. ID: ${identifier}. Registration email sent to the company admin.`
          : (res?.data?.message ?? "Company created successfully")
      );
      reset();
      router.push(`/company-setup/profile?id=${companyId}`);
    } catch (e: any) {
      console.log("error creating", e);
      const message = e?.response?.data?.message ?? e?.response?.data;
      toast.error(
        typeof message === "string" && message
          ? message
          : "Error creating company"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-20">
      <Formik
        initialValues={initialValues}
        onSubmit={(values, { resetForm }) => {
          console.log("values", values);
          createCompany(values, resetForm);
        }}
        validationSchema={companySchema}
      >
        {({ errors, validateForm, setTouched, submitForm }) => (
          <Form>
            <div className="w-full text-primary-dark  flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div
                  className="my-3 cursor-pointer flex text-sm items-center gap-2"
                  onClick={() => router.back()}
                >
                  <IoIosArrowBack size={16} />
                </div>
                <h3 className="font-semibold text-xl">Create New Company</h3>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  const formErrors = await validateForm();
                  setTouched(
                    Object.keys(initialValues).reduce(
                      (touched, key) => ({ ...touched, [key]: true }),
                      {}
                    ),
                    true
                  );
                  const firstError = Object.values(formErrors)[0];
                  if (firstError) {
                    toast.error(String(firstError));
                    return;
                  }
                  submitForm();
                }}
                className="rounded-xl bg-primary-green px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating..." : "Create Company"}
              </button>
            </div>
            <div className="flex flex-col mt-10">
              <h4 className="header-4">Company Information</h4>
              <Border hasTopBottomMargin={false} />
              <div className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <FormikControl
                    style={getStyles(errors, "companyName")}
                    control="input"
                    type="text"
                    isRequired
                    label="Name"
                    name="companyName"
                    placeholder="Company Name"
                  />
                  <FormikControl
                    style={getStyles(errors, "industry")}
                    control="input"
                    type="text"
                    isRequired
                    label="Industry"
                    name="industry"
                    placeholder="Industry"
                  />
                  <FormikControl
                    style={getStyles(errors, "companyAddress")}
                    control="input"
                    type="text"
                    isRequired
                    label="Address"
                    name="companyAddress"
                    placeholder="Address"
                  />
                  <FormikControl
                    style={getStyles(errors, "companyDigitalAddress")}
                    control="input"
                    type="text"
                    label="Digital Address"
                    name="companyDigitalAddress"
                    placeholder="Digital Address"
                  />
                </div>
                <FormikControl
                  style={getStyles(errors, "description")}
                  control="textarea"
                  rows={4}
                  type="text"
                  isRequired
                  label="Description"
                  name="description"
                  placeholder="Description"
                />
              </div>

              {/* CONTACT INFORMAITON */}
              <div className="mt-5">
                <h4 className="header-4">Contact Person</h4>
                <Border hasTopBottomMargin={false} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <FormikControl
                  style={getStyles(errors, "primaryContactName")}
                  control="input"
                  type="text"
                  isRequired
                  label="Primary Contact Name"
                  name="primaryContactName"
                />
                <FormikControl
                  style={getStyles(errors, "primaryContactEmail")}
                  control="input"
                  type="text"
                  isRequired
                  label="Primary Contact Email"
                  name="primaryContactEmail"
                />
                <FormikControl
                  style={getStyles(errors, "primaryContactPhoneNumber")}
                  control="input"
                  type="text"
                  isRequired
                  label="Primary Contact Phone Number"
                  name="primaryContactPhoneNumber"
                />
              </div>

              {/* TAX AND BANK INFORMATION */}

              <div className="mt-5">
                <h4 className="header-4">Tax & Bank Information</h4>
                <Border hasTopBottomMargin={false} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <FormikControl
                  style={getStyles(errors, "companyBankName")}
                  control="input"
                  type="text"
                  label="Company Bank Name"
                  name="companyBankName"
                />
                <div className="holderStyle">
                  <label htmlFor="primaryCurrency" className="labelStyle">
                    Currency <RequiredMarker />
                  </label>
                  <Field
                    as="select"
                    id="primaryCurrency"
                    name="primaryCurrency"
                    className="inputStyle w-full"
                    style={getStyles(errors, "primaryCurrency")}
                  >
                    <option value="">Select currency</option>
                    <option value="GHC">GHC</option>
                    <option value="USD">USD</option>
                    <option value="JPY">JPY</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </Field>
                  <ShowError name="primaryCurrency" />
                </div>
                <FormikControl
                  style={getStyles(errors, "taxId")}
                  control="input"
                  type="text"
                  label="Tax ID"
                  name="taxId"
                />
              </div>

              <div className="mt-5">
                <h4 className="header-4">Company Admin Info</h4>
                <Border hasTopBottomMargin={false} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <FormikControl
                  style={getStyles(errors, "adminFirstName")}
                  control="input"
                  type="text"
                  isRequired
                  label="Admin first name"
                  name="adminFirstName"
                />
                <FormikControl
                  style={getStyles(errors, "adminLastName")}
                  control="input"
                  type="text"
                  isRequired
                  label="Admin last name"
                  name="adminLastName"
                />
                <FormikControl
                  style={getStyles(errors, "adminEmail")}
                  control="input"
                  type="text"
                  isRequired
                  label="Admin email"
                  name="adminEmail"
                />
                <FormikControl
                  style={getStyles(errors, "adminPhone")}
                  control="input"
                  type="text"
                  isRequired
                  label="Admin phone"
                  name="adminPhone"
                />
              </div>

              <div className="mt-5">
                <h4 className="header-4">Jurisdiction</h4>
                <Border hasTopBottomMargin={false} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <FormikControl
                  style={getStyles(errors, "country")}
                  control="input"
                  type="text"
                  isRequired
                  label="Country"
                  name="country"
                  placeholder="Country"
                />
                <FormikControl
                  style={getStyles(errors, "region")}
                  control="input"
                  type="text"
                  isRequired
                  label="Region"
                  name="region"
                  placeholder="Region or state"
                />
              </div>

              <div className="mt-5">
                <h4 className="header-4">Branding</h4>
                <Border hasTopBottomMargin={false} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <FormikControl
                  style={getStyles(errors, "logoUrl")}
                  control="input"
                  type="text"
                  label="Logo URL"
                  name="logoUrl"
                  placeholder="https://..."
                />
                <FormikControl
                  style={getStyles(errors, "brandColor")}
                  control="input"
                  type="text"
                  label="Brand color"
                  name="brandColor"
                  placeholder="#0F766E"
                />
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateCompany;
