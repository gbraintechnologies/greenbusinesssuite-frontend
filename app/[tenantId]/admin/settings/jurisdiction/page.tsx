"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import services from "@/services";
import LoadingIcon from "@/components/LoadingIcon/LoadingIcon";

function value(company: any, ...keys: string[]) {
  for (const key of keys) {
    const found = company?.[key];
    if (found != null && String(found).trim() !== "") return String(found);
  }
  return "—";
}

const rows = [
  { label: "Company", keys: ["companyName", "company_name"] },
  { label: "Country", keys: ["country"] },
  { label: "Region", keys: ["region"] },
  { label: "Address", keys: ["companyAddress", "company_address"] },
  {
    label: "Digital address",
    keys: ["companyDigitalAddress", "company_digital_address"],
  },
  { label: "Industry", keys: ["industry"] },
  { label: "Primary currency", keys: ["primaryCurrency", "primary_currency"] },
];

export default function JurisdictionPage(props: {
  params: Promise<{ tenantId: string }>;
}) {
  const params = use(props.params);
  const tenantId = params.tenantId;

  const { data: company, isLoading } = useQuery({
    queryKey: ["company by identifier", tenantId],
    queryFn: services.getCompanyByIdentifier(tenantId),
    enabled: Boolean(tenantId),
  });

  return (
    <div className="w-full max-w-2xl px-2 py-4">
      <h1 className="text-xl font-semibold text-slate-900">Jurisdiction</h1>
      <p className="mt-1 text-sm text-slate-500">
        Country, region, and address recorded for this company. These details
        are read-only here.
      </p>

      {isLoading ? (
        <div className="mt-8">
          <LoadingIcon />
        </div>
      ) : (
        <dl className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4"
            >
              <dt className="text-sm font-medium text-slate-500">{row.label}</dt>
              <dd className="text-sm text-slate-900">
                {value(company, ...row.keys)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
