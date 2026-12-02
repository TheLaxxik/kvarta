import "server-only";

import { getCmsConfig } from "./config";
import { CmsError } from "./errors";
import type { PaginatedDocs, PublicImage } from "./types";

/** Ako dlho (s) sa drží odpoveď CMS v cache. Rovnaké číslo má `revalidate` na stránke. */
export const CMS_REVALIDATE = 60;

/** Timeout jednej požiadavky na CMS. */
const TIMEOUT_MS = 8000;

export type CmsCollection =
  | "nastavenia-firmy"
  | "oznam"
  | "kategorie-ponuky"
  | "ponuka"
  | "denne-menu"
  | "novinky";

/** Query parametre REST API, napr. { sort: "order", "where[validFrom][less_than_equal]": "…" }. */
export type CmsParams = Record<string, string | number | boolean>;

/**
 * GET /api/<kolekcia>?tenant=<CMS_TENANT>&… → `docs`.
 * Každá požiadavka posiela tenanta. Cache: `revalidate` 60 s + tagy `cms` a `cms:<kolekcia>`
 * (na neskoršiu revalidáciu webhookom cez revalidateTag).
 * Pri akejkoľvek chybe vyhodí CmsError – čo s ňou, rozhoduje `loadOrThrow`.
 */
export async function cmsFind<T>(collection: CmsCollection, params: CmsParams = {}): Promise<T[]> {
  const { apiUrl, tenant } = getCmsConfig();

  const search = new URLSearchParams({ depth: "0" });
  for (const [key, value] of Object.entries(params)) search.set(key, String(value));
  search.set("tenant", tenant);
  const url = `${apiUrl}/${collection}?${search}`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: CMS_REVALIDATE, tags: ["cms", `cms:${collection}`] },
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    throw new CmsError(
      timeout ? `${collection}: timeout po ${TIMEOUT_MS} ms` : `${collection}: nedostupné (${describe(error)})`,
      { cause: error },
    );
  }

  if (!res.ok) {
    throw new CmsError(`${collection}: HTTP ${res.status} ${res.statusText}`.trim());
  }

  let body: unknown;
  try {
    body = await res.json();
  } catch (error) {
    throw new CmsError(`${collection}: neplatný JSON`, { cause: error });
  }

  if (!body || typeof body !== "object" || !Array.isArray((body as PaginatedDocs<T>).docs)) {
    throw new CmsError(`${collection}: neočakávaný tvar odpovede (chýba docs[])`);
  }
  return (body as PaginatedDocs<T>).docs;
}

/** Relatívne URL obrázka (lokálny admin bez Blobu) doplní o origin admina. */
export function absoluteImage(image: PublicImage | undefined): PublicImage {
  if (!image?.url) return null;
  if (/^https?:\/\//i.test(image.url)) return image;
  return { ...image, url: new URL(image.url, getCmsConfig().origin).toString() };
}

function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = (error as { cause?: { code?: string; message?: string } }).cause;
  return cause?.code ?? cause?.message ?? error.message;
}
