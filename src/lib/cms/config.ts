import { CmsError } from "./errors";

export type CmsConfig = {
  /** Napr. http://localhost:3001/api (bez lomky na konci). */
  apiUrl: string;
  /** Slug klienta v Esticode Admin, napr. "kvarta". */
  tenant: string;
  /** Origin admina, napr. http://localhost:3001 – na doplnenie relatívnych URL. */
  origin: string;
};

/** Konfigurácia z env. Chýbajúca hodnota = CmsError (správa sa ako nedostupné CMS). */
export function getCmsConfig(): CmsConfig {
  const apiUrl = process.env.CMS_API_URL?.trim().replace(/\/+$/, "");
  const tenant = process.env.CMS_TENANT?.trim();
  if (!apiUrl) throw new CmsError("chýba env CMS_API_URL");
  if (!tenant) throw new CmsError("chýba env CMS_TENANT");

  let origin: string;
  try {
    origin = new URL(apiUrl).origin;
  } catch {
    throw new CmsError(`CMS_API_URL nie je platná URL: ${apiUrl}`);
  }
  return { apiUrl, tenant, origin };
}
