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

/** Green Account customers. Company admins are ADMIN; platform staff are separate. */
export function isClientAccount(session: SessionLike) {
  const role = sessionRole(session);
  return role === "CLIENT" || role === "USER";
}

/**
 * The auth record is who just signed in. A stored company-admin profile must
 * not override a client login on the same browser.
 */
export function sessionForRouting(
  auth: SessionLike,
  admin?: SessionLike
) {
  if (isPlatformAdmin(auth) || isCompanyAdmin(auth) || isClientAccount(auth)) {
    return auth;
  }
  if (!auth && (isPlatformAdmin(admin) || isCompanyAdmin(admin))) return admin;
  return auth ?? admin ?? null;
}

export function postLoginPath(session: SessionLike, redirectTo?: string | null) {
  if (isPlatformAdmin(session)) return "/dashboard";

  if (isCompanyAdmin(session)) {
    const home = `/${publicTenantSlug(sessionTenant(session))}/admin`;
    if (redirectTo && redirectTo.startsWith(`${home}`)) return redirectTo;
    return home;
  }

  // Clients stay in the Green Account portal, even if a company page
  // asked to return them to the company admin or company client area.
  if (redirectTo && redirectTo.startsWith("/client")) return redirectTo;

  return "/client/dashboard";
}
