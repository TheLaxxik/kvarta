import type { DayCode } from "./types";

/** Časové pásmo podniku. Server (Vercel) beží v UTC, preto všetko počítame explicitne v ňom. */
export const CMS_TIME_ZONE = "Europe/Bratislava";

/** Dnešný kalendárny dátum v Bratislave, "YYYY-MM-DD". */
export function bratislavaDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CMS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Dnešný deň v týždni v Bratislave ako kód z API ("mon" … "sun"). */
export function bratislavaDay(now: Date = new Date()): DayCode {
  return new Intl.DateTimeFormat("en-US", { timeZone: CMS_TIME_ZONE, weekday: "short" })
    .format(now)
    .toLowerCase()
    .slice(0, 3) as DayCode;
}

/** Admin ukladá dátumy (validFrom/validTo) ako 12:00 UTC daného dňa – v tomto tvare sa aj porovnávajú. */
export const toNoonUtc = (ymd: string) => `${ymd}T12:00:00.000Z`;
