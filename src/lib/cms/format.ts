import type { Allergen, CompanySettings, DayCode, OpeningHoursRow } from "./types";

/* Pomocné formátovanie dát z CMS – bez väzby na konkrétny dizajn (oddeľovače sa dajú zmeniť). */

export const DAY_ORDER: DayCode[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const DAY_LABELS: Record<DayCode, string> = {
  mon: "Pondelok",
  tue: "Utorok",
  wed: "Streda",
  thu: "Štvrtok",
  fri: "Piatok",
  sat: "Sobota",
  sun: "Nedeľa",
};

/** 9.5 → "9,50" (bez meny). */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("sk-SK", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

/** "+421 902 123 456" → "tel:+421902123456". */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Viacriadková adresa z adminu → neprázdne riadky. */
export function addressLines(address: string | null | undefined): string[] {
  return (address ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/,$/, ""))
    .filter(Boolean);
}

/** Odkaz na mapu: Google Maps z adminu, inak vyhľadanie adresy. */
export function mapsUrl(settings: Pick<CompanySettings, "googleMapsUrl" | "address">): string | null {
  if (settings.googleMapsUrl) return settings.googleMapsUrl;
  const lines = addressLines(settings.address);
  return lines.length ? `https://maps.google.com/?q=${encodeURIComponent(lines.join(", "))}` : null;
}

/** ["1", "7"] → "A 1, 7"; prázdne → null. */
export function formatAllergens(allergens: Allergen[] | null | undefined, prefix = "A "): string | null {
  if (!allergens?.length) return null;
  return prefix + [...allergens].sort((a, b) => Number(a) - Number(b)).join(", ");
}

export type HoursRow = { label: string; value: string };

type HoursOptions = {
  /** Medzi dňami v rozsahu ("Utorok — Štvrtok"). */
  daySeparator?: string;
  /** Medzi časmi ("11:30 — 22:00"). */
  timeSeparator?: string;
  closedLabel?: string;
};

/**
 * Otváracie hodiny z adminu → riadky tabuľky.
 * Deň s viacerými riadkami (prestávka) → "11:00 — 14:00, 17:00 — 22:00".
 * Po sebe idúce dni s rovnakým časom sa zlúčia ("Utorok — Štvrtok"). Dni, ktoré v admine nie sú, sa vynechajú.
 */
export function groupOpeningHours(
  rows: OpeningHoursRow[] | null | undefined,
  { daySeparator = " – ", timeSeparator = " – ", closedLabel = "Zatvorené" }: HoursOptions = {},
): HoursRow[] {
  const perDay = new Map<DayCode, string>();
  for (const day of DAY_ORDER) {
    const dayRows = (rows ?? []).filter((r) => r.day === day);
    if (!dayRows.length) continue;
    const open = dayRows
      .filter((r) => !r.closed && r.from && r.to)
      .sort((a, b) => a.from!.localeCompare(b.from!))
      .map((r) => `${r.from}${timeSeparator}${r.to}`);
    perDay.set(day, open.length ? open.join(", ") : closedLabel);
  }

  const groups: { first: DayCode; last: DayCode; value: string }[] = [];
  let prevIndex = -2;
  for (const [day, value] of perDay) {
    const index = DAY_ORDER.indexOf(day);
    const current = groups.at(-1);
    if (current && current.value === value && index === prevIndex + 1) current.last = day;
    else groups.push({ first: day, last: day, value });
    prevIndex = index;
  }

  return groups.map(({ first, last, value }) => ({
    label: first === last ? DAY_LABELS[first] : `${DAY_LABELS[first]}${daySeparator}${DAY_LABELS[last]}`,
    value,
  }));
}
