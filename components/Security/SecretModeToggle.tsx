"use client";

import clsx from "clsx";
import type { SecretMode } from "@/lib/passwordPolicy";

type Props = {
  mode: SecretMode;
  onChange: (mode: SecretMode) => void;
};

export default function SecretModeToggle({ mode, onChange }: Props) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">Sign-in method</p>
      <div className="inline-flex rounded-xl bg-slate-100 p-1">
        {(
          [
            ["password", "Password"],
            ["pin", "PIN"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={clsx(
              "rounded-lg px-4 py-1.5 text-sm font-medium transition",
              mode === value
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {mode === "pin"
          ? "Green Account PIN: 4 to 6 digits."
          : "Password: 8 or more characters, with uppercase, lowercase, a number, and a symbol."}
      </p>
    </div>
  );
}
