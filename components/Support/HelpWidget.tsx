"use client";

import { useState } from "react";
import { FiMail, FiMessageCircle, FiX } from "react-icons/fi";

const SUPPORT_EMAIL = "support@greenbusinesssuite.com";

const FAQS = [
  {
    q: "How do I reset a password?",
    a: "Open Security from your account menu and set a new password, or use Forgot password on the sign-in page.",
  },
  {
    q: "How do I add a company?",
    a: "Super admins can create a company from Companies → All Companies → Create.",
  },
  {
    q: "Who can change roles?",
    a: "Platform administrators manage roles from User management. Company admins manage their own clients.",
  },
];

export default function HelpWidget() {
  const [open, setOpen] = useState(false);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    "Hello Green Business Suite support, I need help."
  )}`;

  return (
    <div className="relative">
      {open && (
        <div className="absolute bottom-full left-0 z-30 mb-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-900">Support</p>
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
            {FAQS.map((item) => (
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
          FAQs, WhatsApp, and email support.
        </p>
      </button>
    </div>
  );
}
