/**
 * Dátová vrstva pre Esticode Admin (Payload, multi-tenant).
 * Nezávislá od dizajnu webu – priečinok sa dá skopírovať do iného projektu.
 *
 * Env: CMS_API_URL (napr. http://localhost:3001/api), CMS_TENANT (slug klienta).
 * Stránka, ktorá dáta používa, má mať `export const revalidate = 60` (= CMS_REVALIDATE).
 */
export { getAnnouncement, getCurrentDailyMenu, getMenu, getNews, getSettings } from "./queries";
export { CMS_REVALIDATE } from "./client";
export { CmsError, isBuildPhase } from "./errors";
export { CMS_TIME_ZONE, bratislavaDate, bratislavaDay } from "./date";
export * from "./format";
export type * from "./types";
