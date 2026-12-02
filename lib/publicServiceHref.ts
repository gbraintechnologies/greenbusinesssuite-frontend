import { publicTenantSlug } from "@/lib/postLoginPath";

const INTERNAL_TENANT = /mesh_suite_db/i;

type FormLink = {
  id?: string | number;
  url?: string | null;
};

/** Public apply link that does not reveal the internal database name. */
export function publicServiceHref(form: FormLink) {
  const id = form?.id;
  const safe = id != null && id !== "" ? `/f/${id}` : "/client/services";
  const url = String(form?.url ?? "").trim();
  if (!url || INTERNAL_TENANT.test(url)) return safe;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("/")
  ) {
    return url;
  }
  return safe;
}

export function publishedFormUrl(
  formId: string | number,
  options?: { anonymous?: boolean; tenantId?: string | null; companyId?: string | number | null }
) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  if (options?.anonymous !== false) {
    return `${origin}/f/${formId}`;
  }
  const slug = publicTenantSlug(options?.tenantId);
  const company = options?.companyId ?? "";
  return `${origin}/${slug}/invite-form?f=${formId}&c=${company}`;
}
