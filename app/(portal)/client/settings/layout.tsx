"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BsArrowLeft } from "react-icons/bs";

const tabs = [
  { href: "/client/settings", label: "Account" },
  { href: "/client/settings/business-profile", label: "Business profile" },
  { href: "/client/settings/security", label: "Security" },
];

export default function ClientSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="px-5 py-6 pb-16 sm:px-8">
      <Link
        href="/client/dashboard"
        className="mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50"
      >
        <BsArrowLeft size={16} />
        Back
      </Link>
      <h1 className="text-xl font-semibold text-slate-900">Account</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Update your personal details, complete your business profile, or change
        your password.
      </p>
      <nav className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active =
            tab.href === "/client/settings"
              ? pathname === "/client/settings" || pathname === "/client/profile"
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                active
                  ? "bg-brand-600 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  );
}
