"use client";

import { useState } from "react";
import { FiMail, FiMessageCircle, FiX } from "react-icons/fi";
import useAuth from "@/hooks/useAuth";
import { isPlatformAdmin } from "@/lib/platformRole";
import { isCompanyAdmin } from "@/lib/postLoginPath";

const SUPPORT_EMAIL = "support@greenbusinesssuite.com";

type Audience = "superadmin" | "company" | "client";

const FAQS: Record<Audience, { q: string; a: string }[]> = {
  superadmin: [
    {
      q: "How do I add a company?",
      a: "Go to Companies → All Companies → Create, then set the company admin and branding.",
    },
    {
      q: "How do I assign a form to a company?",
      a: "Open the company profile, choose Assigned Forms, and assign a form that is not marked as a template.",
    },
    {
      q: "How do I manage platform roles?",
      a: "Open User management to create staff, then Settings → Access to review roles and permissions.",
    },
    {
      q: "How do I publish a form?",
      a: "Finish the form in Form Builder, assign it to a company, then publish it so clients can apply.",
    },
  ],
  company: [
    {
      q: "How do I publish a form for clients?",
      a: "Open Forms, choose the assigned form, and select Publish for clients.",
    },
    {
      q: "How do I see my company's clients?",
      a: "Open Green Account businesses under user management to view clients registered with your company.",
    },
    {
      q: "How do I update company branding?",
      a: "Open Company profile → Branding Settings to change the logo, color, and public page.",
    },
    {
      q: "How do I reset my password?",
      a: "Open Settings → Security and set a new password, or use Forgot password on the sign-in page.",
    },
  ],
  client: [
    {
      q: "How do I apply for a service?",
      a: "Open Services, choose a published program, and submit the form.",
    },
    {
      q: "Where are my applications?",
      a: "Your dashboard lists submitted and incomplete applications. Open one to continue or review it.",
    },
    {
      q: "How do I update my profile?",
      a: "Open your account menu and choose Settings to update your name, phone, and business profile.",
    },
    {
      q: "How do I reset my password?",
      a: "Open Settings → Security, or use Forgot password on the sign-in page.",
    },
  ],
};

const TITLES: Record<Audience, string> = {
  superadmin: "Super admin help",
  company: "Company admin help",
  client: "Client help",
};

export default function HelpWidget({
  audience,
}: {
  audience?: Audience;
}) {
  const { auth } = useAuth();
  const [open, setOpen] = useState(false);

  const resolved: Audience =
    audience ??
    (isPlatformAdmin(auth)
      ? "superadmin"
      : isCompanyAdmin(auth)
        ? "company"
        : "client");

  const faqs = FAQS[resolved];
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Hello Green Business Suite support, I need help with the ${TITLES[resolved].toLowerCase()}.`
  )}`;

  return (
    <div className="relative">
      {open && (
        <div className="absolute bottom-full left-0 z-30 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">
              {TITLES[resolved]}
            </p>
            <button
              type="button"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close help"
              onClick={() => setOpen(false)}
            >
              <FiX size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {faqs.map((item) => (
              <details key={item.q} className="rounded-lg bg-slate-50 px-2.5 py-2">
                <summary className="cursor-pointer text-xs font-medium text-slate-800">
                  {item.q}
                </summary>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-1.5">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-brand-700"
            >
              <FiMail size={13} />
              Email support
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FiMessageCircle size={13} />
              WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="w-full rounded-xl bg-gradient-to-br from-brand-50 to-emerald-50 px-3 py-2.5 text-left ring-1 ring-brand-100 transition hover:ring-brand-300"
        aria-expanded={open}
      >
        <p className="text-xs font-semibold text-brand-800">Need help?</p>
        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
          {TITLES[resolved]}, WhatsApp, and email.
        </p>
      </button>
    </div>
  );
}
