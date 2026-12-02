# Kvarta

Firemná stránka reštaurácie Kvarta — sezónna kuchyňa, nové menu každý kvartál.

Next.js 16 (App Router), serverový build nasadzovaný na Vercel (`kvarta.esticode.sk`).
Obsah (kontakt, otváracie hodiny, ponuka, denné menu, oznam) sa načítava z **Esticode Admin**
(Payload, multi-tenant) a obnovuje sa cez ISR každých **60 s**.

```bash
npm install
cp .env.example .env.local   # a vyplň hodnoty
npm run dev     # http://localhost:3000
npm run build && npm start   # produkčný build lokálne (tu sa dá overiť ISR)
```

## Env

| Premenná | Lokálne | Popis |
|---|---|---|
| `CMS_API_URL` | `http://localhost:3001/api` | REST API Esticode Admin |
| `CMS_TENANT` | `kvarta` | slug klienta v admine (posiela sa ako `?tenant=`) |
| `ADMIN_URL` | — | cieľ presmerovania `/admin` (predvolene `https://admin.esticode.sk/cms`) |

Na Verceli nastav `CMS_API_URL` na produkčný admin (napr. `https://admin.esticode.sk/api`) — localhost tam nie je dostupný.

## Dátová vrstva `src/lib/cms/`

Oddelená od dizajnu, dá sa skopírovať do iného webu (stačí env a `images.remotePatterns` pre Vercel Blob).

- `getSettings()`, `getAnnouncement()`, `getMenu()`, `getCurrentDailyMenu()`, `getNews()` — `queries.ts`
- cache: `fetch` s `revalidate: 60` a tagmi `cms`, `cms:<kolekcia>` (pripravené na webhook + `revalidateTag`)
- aktuálne denné menu: záznam, kde `validFrom ≤ dnes ≤ validTo`, „dnes“ v `Europe/Bratislava`
- chyby CMS (sieť, timeout, HTTP mimo 2xx, zlý JSON):
  - **beh (ISR)**: zaloguje `[cms] …` a vyhodí chybu → Next ponechá poslednú úspešne vygenerovanú stránku
    a pri ďalšej požiadavke skúsi znova,
  - **build**: zaloguje a pokračuje s prázdnymi dátami (build nespadne).
- prázdne dáta v CMS → web zobrazí neutrálny stav („Informácie práve aktualizujeme.“) alebo sekciu skryje.

## Súbory

- `src/app/page.tsx` — sekcie stránky (`revalidate = 60`)
- `src/components/MenuTabs.tsx` — jedálny lístok (záložky; dáta cez props)
- `src/components/menuTabsData.ts` — mapovanie ponuky a denného menu z CMS na záložky
- `src/components/ReservationForm.tsx` — rezervačný formulár (demo, nič neodosiela)
- `src/components/Logo.tsx` — logo a značka štvrtinového kruhu
- `src/app/globals.css` — dizajnové tokeny a štýly

Workflow `.github/workflows/deploy.yml` (GitHub Pages) je vypnutý (len ručné spustenie) — zmazať po nasadení na Vercel.

Fotografie dizajnu: Unsplash.
