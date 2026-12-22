/**
 * Dernières fiches ville ouvertes, gardées dans le navigateur (localStorage).
 * Slug et nom, rien d'autre ; jamais envoyé au serveur ; 6 villes au plus.
 */
export interface RecentCity {
  slug: string;
  name: string;
}

const KEY = "mvi:recent-cities";
const CHANGED = "mvi:recent-cities-changed";
const MAX = 6;
const EMPTY: RecentCity[] = [];

function parse(raw: string | null): RecentCity[] {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    return data
      .filter(
        (c): c is RecentCity =>
          typeof c?.slug === "string" && /^[a-z0-9-]{1,80}$/.test(c.slug) && typeof c?.name === "string",
      )
      .slice(0, MAX);
  } catch {
    return EMPTY;
  }
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function recordCityView(slug: string, name: string): void {
  try {
    const next = [{ slug, name }, ...parse(readRaw()).filter((c) => c.slug !== slug)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* stockage indisponible : rien à reprendre, rien de cassé */
  }
}

export function clearRecentCities(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
  window.dispatchEvent(new Event(CHANGED));
}

// Branchement useSyncExternalStore : l'instantané garde la même référence tant que le texte stocké
// n'a pas changé. Côté serveur et pendant l'hydratation, la liste est vide.
export function subscribeRecentCities(notify: () => void): () => void {
  window.addEventListener(CHANGED, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CHANGED, notify);
    window.removeEventListener("storage", notify);
  };
}

let cachedRaw: string | null = null;
let cached: RecentCity[] = EMPTY;
export function recentCitiesSnapshot(): RecentCity[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}
export const recentCitiesServerSnapshot = (): RecentCity[] => EMPTY;
