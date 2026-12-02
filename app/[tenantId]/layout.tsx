"use client";

import useAuth from "@/hooks/useAuth";
import useCompany from "@/hooks/useCompany";
import { notFound, useSearchParams } from "next/navigation";

// Next & React imports
import React, { Suspense, useEffect, use } from "react";

import SetupLoader from "@/components/SetupLoader/SetupLoader";

import { useQuery } from "@tanstack/react-query";
import services from "@/services";
import SessionExpiredModal from "@/components/GlobalModal/GlobalModal";
import { CoreModules } from "@/config/modules";

interface layoutProps {
  children: React.ReactNode;
  params: Promise<{ tenantId: string }>;
}

function buildFallbackBranding(
  tenantId: string,
  companyName: string,
  companyId: number | string | null = null
) {
  return {
    modules: [],
    categorySpecificModules: [],
    companyModules: CoreModules,
    color: "#1FA35C",
    company_identifier: tenantId,
    // branding record id (unknown until branding is created)
    id: null,
    brandingId: null,
    // numeric company PK used by company profile APIs
    companyId,
    logo: "",
    name: companyName || "Company",
  };
}

function TenantLayoutInner(props: layoutProps) {
  const params: any = use(props.params);

  const { children } = props;

  const tenantId = params.tenantId;
  const searchParams = useSearchParams();
  const companyNameFromLink = searchParams.get("c")?.trim() || "";

  const { addAuthData } = useAuth();
  const { companyBranding, setCompanyBranding, storageReady } = useCompany();

  const brandingMatchesTenant =
    companyBranding?.company_identifier === tenantId;

  const { data, isLoading, isFetched } = useQuery({
    queryKey: ["get company branding info", tenantId],
    queryFn: services.getCompanyBranding(tenantId),
    enabled: !!tenantId,
    retry: 1,
  });

  // Resolve company record when branding is missing or lacks a companyId
  const shouldLookupCompany =
    !!tenantId &&
    isFetched &&
    (!data || !data?.companyId);

  const { data: companyByIdentifier, isFetched: companyLookupFetched } =
    useQuery({
      queryKey: ["get company by identifier", tenantId],
      queryFn: services.getCompanyByIdentifier(tenantId),
      enabled: shouldLookupCompany,
      retry: 0,
    });

  const resolvedCompanyName =
    data?.companyName ||
    companyNameFromLink ||
    companyByIdentifier?.companyName ||
    companyByIdentifier?.company_name ||
    "";

  // Apply branding from API when available
  useEffect(() => {
    if (!data) return;

    const {
      id: brandingId,
      companyName,
      color,
      companyId,
      logo,
      tenancyId,
      modules,
      categorySpecificModules,
    } = data;

    const allModules = [
      ...(modules?.map((element: any) => element.moduleName) || []),
      ...(categorySpecificModules?.map(
        (element: any) => element.moduleName
      ) || []),
    ];

    // Branding with no modules assigned should still expose core portal features
    const companyModules =
      allModules.length > 0 ? allModules : CoreModules;

    const newBranding = {
      modules,
      categorySpecificModules,
      companyModules,
      color: color || "#1FA35C",
      company_identifier: tenancyId || tenantId,
      // Keep branding PK and company PK distinct (profile pages need companyId)
      id: brandingId ?? null,
      brandingId: brandingId ?? null,
      companyId: companyId ?? null,
      logo: logo || "",
      name:
        companyName ||
        companyNameFromLink ||
        companyByIdentifier?.companyName ||
        "Company",
    };

    if (
      !companyBranding ||
      JSON.stringify(companyBranding) !== JSON.stringify(newBranding)
    ) {
      setCompanyBranding(newBranding);
    }
  }, [data, tenantId, companyNameFromLink, companyByIdentifier]);

  // Branding record missing, but the company itself exists.
  useEffect(() => {
    if (!isFetched || data || isLoading) return;
    if (shouldLookupCompany && !companyLookupFetched) return;
    if (!companyByIdentifier) return;

    const realName = resolvedCompanyName || tenantId;
    const resolvedCompanyId =
      companyByIdentifier?.id ??
      companyByIdentifier?.companyId ??
      companyByIdentifier?.company_id ??
      null;

    if (!brandingMatchesTenant || !companyBranding?.companyId) {
      setCompanyBranding(
        buildFallbackBranding(tenantId, realName, resolvedCompanyId)
      );
    }
  }, [
    data,
    isFetched,
    isLoading,
    brandingMatchesTenant,
    companyBranding?.companyId,
    tenantId,
    resolvedCompanyName,
    shouldLookupCompany,
    companyLookupFetched,
    companyByIdentifier,
  ]);

  useEffect(() => {
    addAuthData({ tenantId: tenantId });
  }, [tenantId]);

  const lookupsDone =
    isFetched && (!shouldLookupCompany || companyLookupFetched);
  const companyMissing = lookupsDone && !data && !companyByIdentifier;

  if (companyMissing) {
    notFound();
  }

  // storageReady is false on server + first client paint → same loader HTML (no mismatch)
  if (!storageReady || !lookupsDone || !brandingMatchesTenant) {
    return (
      <div className="w-screen h-screen bg-gradient-to-r from-[#64748B1A] via-[#fff] to-[#F8FAFC] background-animate flex items-center justify-center">
        <SetupLoader />
      </div>
    );
  }

  return (
    <>
      <SessionExpiredModal />
      {children}
    </>
  );
}

export default function Layout(props: layoutProps) {
  return (
    <Suspense fallback={null}>
      <TenantLayoutInner {...props} />
    </Suspense>
  );
}
