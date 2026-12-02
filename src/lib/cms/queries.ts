import "server-only";

import { absoluteImage, cmsFind } from "./client";
import { bratislavaDate, bratislavaDay, toNoonUtc } from "./date";
import { loadOrThrow } from "./errors";
import type {
  Announcement,
  CompanySettings,
  CurrentDailyMenu,
  DailyMenu,
  MenuCategory,
  MenuCategoryDoc,
  MenuItem,
  NewsItem,
} from "./types";

/*
 * Verejné funkcie dátovej vrstvy. Každá vracia:
 *  - dáta, ak CMS odpovie (prázdne CMS = null / [] → web zobrazí neutrálny stav),
 *  - pri chybe CMS počas buildu tiež null / [] (build nespadne),
 *  - pri chybe CMS počas behu vyhodí CmsError → Next ponechá poslednú úspešnú verziu stránky.
 */

const byOrder = (a: { order?: number | null; name: string }, b: { order?: number | null; name: string }) =>
  (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, "sk");

/** Nastavenia firmy (kontakt, adresa, otváracie hodiny, sociálne siete). */
export function getSettings(): Promise<CompanySettings | null> {
  return loadOrThrow(
    "nastavenia firmy",
    async () => {
      const [doc] = await cmsFind<CompanySettings>("nastavenia-firmy", { limit: 1 });
      return doc ? { ...doc, logoPublic: absoluteImage(doc.logoPublic) } : null;
    },
    null,
  );
}

/** Oznam – len ak je zapnutý a má nadpis alebo text. */
export function getAnnouncement(): Promise<Announcement | null> {
  return loadOrThrow(
    "oznam",
    async () => {
      const [doc] = await cmsFind<Announcement>("oznam", { limit: 1 });
      if (!doc || doc.enabled === false || !(doc.title?.trim() || doc.text?.trim())) return null;
      return { ...doc, imagePublic: absoluteImage(doc.imagePublic) };
    },
    null,
  );
}

/** Kategórie ponuky s dostupnými položkami, zoradené podľa poradia. Prázdne kategórie vynechá. */
export function getMenu(): Promise<MenuCategory[]> {
  return loadOrThrow(
    "ponuka",
    async () => {
      const [categories, items] = await Promise.all([
        cmsFind<MenuCategoryDoc>("kategorie-ponuky", { pagination: false, sort: "order" }),
        cmsFind<MenuItem>("ponuka", { pagination: false, sort: "order" }),
      ]);

      const byCategory = new Map<number, MenuItem[]>();
      for (const item of items) {
        const id = typeof item.category === "object" ? item.category.id : item.category;
        const list = byCategory.get(id) ?? [];
        list.push({ ...item, imagePublic: absoluteImage(item.imagePublic) });
        byCategory.set(id, list);
      }

      return [...categories]
        .sort(byOrder)
        .map((category) => ({ ...category, items: (byCategory.get(category.id) ?? []).sort(byOrder) }))
        .filter((category) => category.items.length > 0);
    },
    [],
  );
}

/**
 * Aktuálne denné menu: záznam, kde validFrom ≤ dnes ≤ validTo, pričom „dnes“ je dátum
 * v Europe/Bratislava (nie UTC servera). Obdobia sa v admine nesmú prekrývať → najviac 1 záznam.
 */
export function getCurrentDailyMenu(now: Date = new Date()): Promise<CurrentDailyMenu | null> {
  return loadOrThrow(
    "denné menu",
    async () => {
      const today = toNoonUtc(bratislavaDate(now));
      const [menu] = await cmsFind<DailyMenu>("denne-menu", {
        "where[validFrom][less_than_equal]": today,
        "where[validTo][greater_than_equal]": today,
        limit: 1,
      });
      if (!menu) return null;
      const day = bratislavaDay(now);
      return { menu, day, today: menu.days?.find((d) => d.day === day) ?? null };
    },
    null,
  );
}

/** Publikované novinky, od najnovších. */
export function getNews(limit = 10): Promise<NewsItem[]> {
  return loadOrThrow(
    "novinky",
    async () => {
      const docs = await cmsFind<NewsItem>("novinky", { sort: "-date", limit });
      return docs.map((doc) => ({ ...doc, imagePublic: absoluteImage(doc.imagePublic) }));
    },
    [],
  );
}
