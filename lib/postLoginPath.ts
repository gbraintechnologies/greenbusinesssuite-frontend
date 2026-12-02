import { BUSINESS_SUITE_IDENTIFIER } from "@/lib/businessSuite";
import { isPlatformAdmin, sessionRole } from "@/lib/platformRole";

const INTERNAL_TENANTS = new Set(["", "mesh_suite_db"]);

type SessionLike = {
  roleName?: string;
  role_name?: string;
  tenantId?: string;
  tenant_id?: string;
  companyIdentifier?: string;
  company_identifier?: string;
} | null | undefined;

export function sessionTenant(session: SessionLike) {
  const raw =
    session?.tenantId ??
    session?.tenant_id ??
    session?.companyIdentifier ??
    session?.company_identifier ??
    "";
  return String(raw).trim();
}

/** Company portal slug. Never exposes the internal default database name. */
export function publicTenantSlug(tenant?: string | null) {
  const value = String(tenant ?? "").trim();
  if (INTERNAL_TENANTS.has(value)) return BUSINESS_SUITE_IDENTIFIER;
  return value;
}

export function isCompanyAdmin(session: SessionLike) {
  if (sessionRole(session) !== "ADMIN") return false;
  const tenant = sessionTenant(session);
  return Boolean(tenant) && !INTERNAL_TENANTS.has(tenant);
}

export function postLoginPath(session: SessionLike, redirectTo?: string | null) {
  if (isPlatformAdmin(session)) return "/dashboard";

  if (isCompanyAdmin(session)) {
    const home = `/${sessionTenant(session)}/admin`;
    if (redirectTo && redirectTo.startsWith(`${home}`)) return redirectTo;
    return home;
  }

  if (
    redirectTo &&
    redirectTo.startsWith("/") &&
    !redirectTo.startsWith("//")
  ) {
    return redirectTo;
  }

  return "/client/dashboard";
}
