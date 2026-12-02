import { formatAllergens, formatPrice } from "@/lib/cms";
import type { CurrentDailyMenu, MenuCategory, PublicImage } from "@/lib/cms";
import type { Dish, MenuTab } from "./MenuTabs";

/** Fotky bočného panelu, keď kategória v CMS nemá žiadnu položku s obrázkom (dizajn webu, nie obsah). */
const FALLBACK_PHOTOS = [
  { id: "photo-1504674900247-0877df9cc836", alt: "Misky s predjedlami a čerstvými bylinkami na tmavom stole" },
  { id: "photo-1414235077428-338989a2e8c0", alt: "Servírovanie hlavného jedla na bielom tanieri pri prestretom stole" },
  { id: "photo-1600891964599-f61ba0e24092", alt: "Stôl plný zdieľaných jedál a dezertov" },
  { id: "photo-1510812431401-41d2bd2722f3", alt: "Pohárik červeného vína pri spoločnom prípitku" },
];
const DAILY_PHOTO = { id: "photo-1424847651672-bf20a4b0982b", alt: "Spoločný stôl plný zdieľaných jedál" };

const unsplash = ({ id, alt }: { id: string; alt: string }) => ({
  src: `https://images.unsplash.com/${id}?w=900&q=75`,
  alt,
  width: 760,
  height: 950,
});

const cmsPhoto = (image: NonNullable<PublicImage>, fallbackAlt: string) => ({
  src: image.url,
  alt: image.alt || fallbackAlt,
  width: image.width || 760,
  height: image.height || 950,
});

const tags = (...values: (string | null | undefined)[]) => values.filter((v): v is string => Boolean(v));

/** Záložka „Denné menu“ – len ak je na dnešok v CMS menu s aspoň jedným jedlom/polievkou. */
export function dailyMenuTab(current: CurrentDailyMenu | null): MenuTab | null {
  const today = current?.today;
  if (!today) return null;

  const dishes: Dish[] = [];
  if (today.soup?.trim()) {
    dishes.push({
      id: `daily-soup`,
      name: today.soup,
      tags: tags("polievka", formatAllergens(today.soupAllergens)),
    });
  }
  (today.meals ?? []).forEach((meal, i) => {
    dishes.push({
      id: `daily-${meal.id ?? i}`,
      name: meal.name,
      price: formatPrice(meal.price),
      tags: tags(formatAllergens(meal.allergens)),
    });
  });
  if (!dishes.length) return null;

  return {
    id: "denne-menu",
    label: "Denné menu",
    dishes,
    photo: unsplash(DAILY_PHOTO),
    note: current.menu.note,
  };
}

/** Kategórie ponuky z CMS → záložky. */
export function menuTabs(categories: MenuCategory[]): MenuTab[] {
  return categories.map((category, index) => {
    const withImage = category.items.find((item) => item.imagePublic?.url);
    return {
      id: `kategoria-${category.id}`,
      label: category.name,
      dishes: category.items.map((item) => ({
        id: `item-${item.id}`,
        name: item.name,
        desc: item.description,
        price: formatPrice(item.price),
        tags: tags(formatAllergens(item.allergens)),
      })),
      photo: withImage?.imagePublic
        ? cmsPhoto(withImage.imagePublic, withImage.name)
        : unsplash(FALLBACK_PHOTOS[index % FALLBACK_PHOTOS.length]),
      note: null,
    };
  });
}
