/**
 * Verejné typy Esticode Admin (Payload, multi-tenant).
 * Zdroj: esticode-admin/src/payload-types.ts – len polia, ktoré vracia verejné REST API
 * (anonymná požiadavka s ?tenant=<slug>, depth=0). Pri zmene schémy v admine aktualizuj aj tu.
 */

export type DayCode = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** Alergény podľa EÚ 1169/2011, v API ako stringy "1"–"14". */
export type Allergen =
  | "1" | "2" | "3" | "4" | "5" | "6" | "7"
  | "8" | "9" | "10" | "11" | "12" | "13" | "14";

/** Verejný obrázok z Vercel Blob (virtuálne pole `<názov>Public`). */
export type PublicImage = {
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
} | null;

/** Odpoveď REST zoznamu (Payload `PaginatedDocs`). */
export type PaginatedDocs<T> = {
  docs: T[];
  totalDocs: number;
  limit: number;
  page?: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type Base = { id: number; updatedAt: string; createdAt: string };

export type OpeningHoursRow = {
  day: DayCode;
  closed?: boolean | null;
  from?: string | null;
  to?: string | null;
  id?: string | null;
};

/** `nastavenia-firmy` – jeden záznam na klienta. */
export type CompanySettings = Base & {
  name: string;
  logoPublic?: PublicImage;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  googleMapsUrl?: string | null;
  openingHours?: OpeningHoursRow[] | null;
  instagram?: string | null;
  facebook?: string | null;
};

/** `oznam` – jeden záznam na klienta, verejne len ak `enabled = true`. */
export type Announcement = Base & {
  enabled?: boolean | null;
  title?: string | null;
  text?: string | null;
  imagePublic?: PublicImage;
};

/** `kategorie-ponuky` */
export type MenuCategoryDoc = Base & {
  name: string;
  order?: number | null;
};

/** `ponuka` – verejne len `available = true`. Pri depth=0 je `category` len ID. */
export type MenuItem = Base & {
  name: string;
  description?: string | null;
  price: number;
  category: number | MenuCategoryDoc;
  allergens?: Allergen[] | null;
  imagePublic?: PublicImage;
  available?: boolean | null;
  order?: number | null;
};

export type DailyMeal = {
  name: string;
  price: number;
  allergens?: Allergen[] | null;
  id?: string | null;
};

export type DailyMenuDay = {
  day: DayCode;
  soup?: string | null;
  soupAllergens?: Allergen[] | null;
  meals?: DailyMeal[] | null;
  id?: string | null;
};

/** `denne-menu` – 1 záznam = 1 obdobie; dátumy uložené ako 12:00 UTC daného dňa. */
export type DailyMenu = Base & {
  title?: string | null;
  validFrom: string;
  validTo: string;
  days?: DailyMenuDay[] | null;
  note?: string | null;
};

/** `novinky` – verejne len `published = true`. */
export type NewsItem = Base & {
  title: string;
  text?: string | null;
  imagePublic?: PublicImage;
  link?: string | null;
  date: string;
  published?: boolean | null;
};

/* ---------- tvary, ktoré vracajú funkcie z queries.ts ---------- */

export type MenuCategory = MenuCategoryDoc & { items: MenuItem[] };

export type CurrentDailyMenu = {
  menu: DailyMenu;
  /** Dnešný deň v Bratislave. */
  day: DayCode;
  /** Dnešný deň v menu, alebo null (napr. víkend). */
  today: DailyMenuDay | null;
};
