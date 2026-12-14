"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import services from "@/services";
import UsingTemplate from "../../../components/UsingTemplate";

function field(
  name: string,
  fieldDataType: string,
  label: string,
  placeHolder: string,
  choiceValue: string[] = []
) {
  return {
    name,
    fieldDataType,
    label,
    placeHolder,
    description: label,
    instruction: "",
    isDeleted: false,
    choiceValue,
    isMandatory: true,
    horizontalAlign: false,
    isStatisticalField: false,
    statisticalFunction: null,
    displayType: null,
    validPattern: null,
    createdOn: new Date(),
    updatedOn: new Date(),
    deletedOn: null,
  };
}

const STARTERS = [
  {
    name: "Client intake",
    description: "Collect a name, contact details, and a short request.",
    fields: [
      field("Full name", "short-text", "Full name", "Enter your full name"),
      field("Email", "email", "Email address", "Enter your email"),
      field("Phone", "phone", "Phone number", "Enter your phone number"),
      field("Request", "long-text", "How can we help?", "Describe your request"),
    ],
  },
  {
    name: "Business profile",
    description: "Company name, registration details, and a contact person.",
    fields: [
      field("Business name", "short-text", "Business name", "Registered business name"),
      field("Registration number", "short-text", "Registration number", "Enter the registration number"),
      field("Contact person", "short-text", "Contact person", "Enter the contact name"),
      field("Email", "email", "Business email", "Enter the business email"),
    ],
  },
  {
    name: "Service feedback",
    description: "A short satisfaction form with a rating and comments.",
    fields: [
      field("Service", "short-text", "Service name", "Which service is this about?"),
      field(
        "Rating",
        "dropdown",
        "How was the service?",
        "Select a rating",
        ["Excellent", "Good", "Fair", "Poor"]
      ),
      field("Comments", "long-text", "Comments", "Tell us what we can improve"),
    ],
  },
];

export default function FormTemplates() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState<string | null>(null);

  const useStarter = (starter: (typeof STARTERS)[number]) => {
    setCreating(starter.name);
    toast.info("Creating form from template…");
    services
      .createNewForm({
        name: starter.name,
        url: "",
        description: starter.description,
        serviceCategory: "General",
        formInstruction: "",
        formSections: [
          {
            name: starter.name,
            description: starter.description,
            ordering: 1,
            isDeleted: false,
            isTable: false,
            formFields: starter.fields,
            createdOn: new Date(),
            updatedOn: new Date(),
          },
        ],
        userMandatory: false,
        publishStatus: "DRAFT",
        isTemplate: false,
        isDeleted: false,
        createdOn: new Date(),
        updatedOn: new Date(),
      })
      .then((res) => {
        toast.dismiss();
        queryClient.invalidateQueries({ queryKey: ["all forms"] });
        queryClient.invalidateQueries({ queryKey: ["unassigned forms"] });
        router.push(`/forms/builder/${res.data}`);
      })
      .catch(() => {
        toast.dismiss();
        toast.error("Could not create the form from this template");
        setCreating(null);
      });
  };

  return (
    <div className="min-h-screen bg-surface-muted px-4 py-6 sm:px-8">
      <h2 className="text-xl font-semibold text-slate-900">Form templates</h2>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Start from a predefined template, then customize the fields in the builder.
        Saved templates from your library appear below.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {STARTERS.map((starter) => (
          <button
            key={starter.name}
            type="button"
            disabled={Boolean(creating)}
            onClick={() => useStarter(starter)}
            className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-300 disabled:opacity-60"
          >
            <p className="text-sm font-semibold text-slate-900">{starter.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {starter.description}
            </p>
            <p className="mt-3 text-xs font-medium text-brand-700">
              {creating === starter.name ? "Creating…" : "Use template"}
            </p>
          </button>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="mb-3 text-sm font-semibold text-slate-800">
          Saved templates
        </h3>
        <UsingTemplate setShowTemplateModal={() => undefined} />
      </div>
    </div>
  );
}
