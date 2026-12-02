/** CMS je nedostupné alebo vrátilo chybu (sieť, timeout, HTTP mimo 2xx, zlý JSON, chýbajúci env). */
export class CmsError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "CmsError";
  }
}

/** `next build` (prerender). Next nastavuje NEXT_PHASE pred spustením build workerov. */
export const isBuildPhase = () => process.env.NEXT_PHASE === "phase-production-build";

/**
 * Spustí načítanie z CMS a rozhodne, čo pri chybe:
 *  - build: chybu zaloguje a vráti `empty` (neutrálny stav), build nespadne,
 *  - beh (ISR revalidácia): chybu zaloguje a vyhodí ďalej. Next potom ponechá
 *    poslednú úspešne vygenerovanú verziu stránky a skúsi to znova pri ďalšej požiadavke.
 */
export async function loadOrThrow<T>(label: string, load: () => Promise<T>, empty: T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    const build = isBuildPhase();
    const reason = error instanceof Error ? error.message : String(error);
    console.error(
      `[cms] ${label}: ${reason}` +
        (build ? " – build pokračuje s prázdnymi dátami" : " – ponecháva sa posledná verzia stránky"),
    );
    if (build) return empty;
    throw error;
  }
}
