// Minimal i18n. No external dependency.
//
// Usage:
//   import { t, type Locale } from "@/lib/i18n";
//   t("home.hero.title", "fr") // "Trouvez la ville qui vous ressemble"
//   t("home.hero.title", "en") // "Find the French city that fits you"
//
// Keys are typed via TranslationKey. Adding a key only in one locale is a
// TypeScript error (locales/en.ts is typed against TranslationDict from
// locales/fr.ts).

import { fr, type TranslationDict, type TranslationKey } from "@/locales/fr";
import { en } from "@/locales/en";

export type Locale = "fr" | "en";

export type { TranslationKey };

const DICTIONARIES: Record<Locale, TranslationDict> = { fr, en };

export const SUPPORTED_LOCALES: readonly Locale[] = ["fr", "en"];

export const DEFAULT_LOCALE: Locale =
  (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as Locale | undefined) === "en"
    ? "en"
    : "fr";

export function isLocale(value: string): value is Locale {
  return value === "fr" || value === "en";
}

export function t(key: TranslationKey, locale: Locale = DEFAULT_LOCALE): string {
  return DICTIONARIES[locale][key] ?? DICTIONARIES.fr[key];
}

// Helpers used by the EN city pages — read the EN seo/description fields if
// present, otherwise compose a generic English template from city stats so
// we never ship a French string on the EN domain.
export function getCityTitle(
  city: { name: string; descriptionEn?: string; seoTitleEn?: string },
  locale: Locale,
): string {
  if (locale === "en") return city.seoTitleEn ?? `${city.name} — Quality of life, reviews & rankings 2027`;
  return `${city.name} — Avis habitants, qualité de vie & classements 2027`;
}

export function getCityDescription(
  city: {
    name: string;
    department: string | null;
    region: string | null;
    scores: { global: number };
    descriptionEn?: string;
    seoDescriptionEn?: string;
  },
  locale: Locale,
): string {
  if (locale === "en") {
    return (
      city.seoDescriptionEn ??
      `${city.name} (${city.department ?? ""}, ${city.region ?? ""}): quality-of-life score ${city.scores.global}/10. Resident reviews, neighbourhoods, local data.`
    );
  }
  return `${city.name} (${city.department}, ${city.region}) : score de qualité de vie ${city.scores.global}/10. Avis d'habitants, quartiers, données locales.`;
}

export function getCityBody(
  city: { name: string; descriptionEn?: string },
  locale: Locale,
): string | undefined {
  if (locale === "en") return city.descriptionEn;
  return undefined;
}

// Cross-domain origins for hreflang. The build-time env should reflect the
// canonical domain for the locale, but we expose both so the FR build can
// still emit the EN hreflang link (and vice versa).
export const ORIGIN_BY_LOCALE: Record<Locale, string> = {
  fr: process.env.NEXT_PUBLIC_BASE_URL_FR ?? "https://www.mavilleideale.fr",
  en: process.env.NEXT_PUBLIC_BASE_URL_EN ?? "https://bestcitiesinfrance.com",
};

// FR families whose EN counterpart shares the exact same slug (only the head
// segment differs). Guides are deliberately excluded — EN guides are native
// content with their own slugs, so there is no 1:1 hreflang pair.
const FR_TO_EN_SEGMENT: Record<string, string> = {
  villes: "cities",
  classements: "rankings",
  regions: "regions",
  departements: "departments",
  comparer: "compare",
  // Les paires département sont construites avec le même `deptToSlug` des deux
  // côtés : `rhone-vs-isere` est identique en FR et en EN, seule la tête change.
  "comparer-departements": "compare-departments",
  quiz: "quiz",
};

const EN_TO_FR_SEGMENT: Record<string, string> = Object.fromEntries(
  Object.entries(FR_TO_EN_SEGMENT).map(([fr, en]) => [en, fr])
);

/**
 * Correspondance complète des **têtes de route** FR → EN.
 *
 * `FR_TO_EN_SEGMENT` au-dessus ne liste que les familles dont le slug est
 * partagé, parce que c'est tout ce dont le hreflang a besoin. Cette table-ci
 * est plus large : elle couvre toutes les têtes des deux arbres, y compris
 * celles dont les slugs divergent, et sert à ce qui raisonne sur les routes
 * plutôt que sur les paires — la redirection FR→EN du Worker et le contrôle de
 * parité (`npm run parity`).
 *
 * Une tête absente ici est signalée par le contrôle de parité comme non
 * mappée : c'est volontaire, on préfère un rapport bruyant à un mappage
 * silencieusement faux. Les exceptions assumées (FR-only ou EN-only) se
 * déclarent dans `PARITY_EXCEPTIONS`, pas ici.
 */
export const FR_TO_EN_ROUTE: Record<string, string> = {
  ...FR_TO_EN_SEGMENT,
  "a-propos": "about",
  avis: "reviews",
  "cadre-de-vie": "quality-of-life",
  "calculateur-cout-reel": "calculator/real-cost",
  "calendrier-immobilier": "property-calendar",
  carte: "map",
  cgu: "terms",
  "climat-2040-timelapse": "climate-2040-timelapse",
  commerces: "retail-coverage",
  "comparer-regions": "compare-regions",
  confidentialite: "privacy-policy",
  connexion: "login",
  "cout-menage": "household-cost",
  demographie: "demographics",
  depuis: "weekend-getaways",
  "depuis-paris": "from-paris",
  donnees: "data-sources",
  emploi: "employment",
  environnement: "environment",
  "espaces-proteges": "protected-areas",
  "qualite-de-l-air": "air-quality",
  "expat-retour": "expat-return",
  favoris: "favorites",
  gentrification: "gentrification",
  glossaire: "glossary",
  guides: "guides",
  internet: "internet-quality",
  leaderboard: "leaderboard",
  "louer-ou-acheter": "own-vs-rent",
  "macro-region": "geographic-zones",
  "mentions-legales": "legal-notice",
  "mes-villes": "my-cities",
  methode: "methodology",
  "orientation-politique": "political-leaning",
  // ⚠️ `ou-vont-les-gens` ↔ `leaving` et `quitter` ↔ `moving-from` : les deux
  // paires étaient croisées, et le croisement se compensait au point que le
  // contrôle de parité passait. `/ou-vont-les-gens/[ville]` (« où vont les gens
  // qui partent d'ici », moteur `migrationFor`) est la jumelle de
  // `/leaving/[city]` ; `/quitter/[pair]` (comparatif origine → destination,
  // moteur `QUITTER_PAIRS`) est celle de `/moving-from/[pair]`. Vérifier par
  // la lib importée, pas par la ressemblance des mots.
  "ou-vont-les-gens": "leaving",
  // Croisement mois × profil. Les slugs de combinaison diffèrent des deux côtés
  // (`avril-monoparental` ↔ `april-single-parent`) : le hreflang de ces pages
  // est donné explicitement par `pathAlternates*`, pas dérivé de cette table,
  // qui ne traduit que la tête.
  "ou-partir": "where-to-go",
  outils: "tools",
  palmares: "overall-ranking",
  parcs: "parks",
  "parent-solo": "single-parent",
  "portraits-types": "community-profiles",
  "pour-qui": "for-who",
  presse: "press",
  quitter: "moving-from",
  "quiz-compatibilite": "quiz/compatibility",
  recherche: "search",
  "red-flags": "red-flags",
  risques: "natural-risks",
  "salaire-equivalent": "salary-equivalent",
  sante: "healthcare",
  securite: "safety",
  "services-publics": "public-services",
  "simulateur-achat": "simulator/purchase",
  sommaire: "site-index",
  sport: "sport",
  synthese: "synthesis",
  tags: "tags",
  "tension-locative": "rental-tension",
  vacances: "vacations",
  velo: "cycling",
  "vivre-avec": "living-on",
  // Sous-segments : mêmes familles, vocabulaire traduit.
  activite: "activity",
  categorie: "category",
  mois: "month",
  profil: "profile",
  personnaliser: "customise",
  // Têtes identiques des deux côtés. Listées explicitement plutôt que traitées
  // par défaut : sans entrée, le contrôle de parité les signale « non mappées »,
  // ce qui est le bon comportement pour une tête qu'on a oublié de déclarer.
  about: "about",
  "city-match": "city-match",
  contact: "contact",
  copilot: "copilot",
  faq: "faq",
  "future-you": "future-you",
  "people-like-you": "people-like-you",
  "projection-5ans": "projection-5ans",
  vibe: "vibe",
};

/**
 * Routes assumées comme n'existant que d'un côté, avec la raison.
 *
 * Le contrôle de parité les exclut du rapport. Toute autre asymétrie remonte
 * comme un écart à combler — c'est le point : la liste des exceptions doit
 * rester courte et argumentée, sinon « parité » ne veut plus rien dire.
 */
export const PARITY_EXCEPTIONS: Record<string, string> = {
  // FR-only
  badge: "R13.1 — la motion backlink vise mairies et offices de tourisme français ; sans objet pour l'audience expat.",
  auth: "Surface de compte, pas de contenu indexable.",
  dashboard: "Surface de compte.",
  "mes-villes": "Surface de compte.",
  favoris: "Surface de compte.",
  connexion: "Surface de compte.",
  actualites: "F71 — agenda OpenAgenda et fil politique, titres et sources en français ; développement EN en pause (ticket HQ-52). Canonical nu, aucun hreflang déclaré.",
  "presidentielle-2027": "Hub électoral FR seul (CLAUDE.md § Politique) : l'audience EN a la projection par ville (/cities/[slug]/2027-election) et /political-leaning, pas de hub dédié ; canonical nu, aucun hreflang déclaré.",
  videos: "Bibliothèque des vidéos de la chaîne, toutes en français ; aucune version anglaise à annoncer. Canonical nu, aucun hreflang déclaré.",
  // EN-only
  "best-value-cities": "Angle expat sans équivalent FR direct (le FR passe par /classements).",
  "my-account": "Surface de compte.",
  "sign-in": "Surface de compte.",
  "niche-rankings": "Regroupement EN des classements de niche ; côté FR ils vivent sous /classements.",
  // `villes-qui-grandissent` pointait vers `cheapest-cities` dans FR_TO_EN_ROUTE
  // (audit 2026-08-18). Les deux pages n'ont rien à voir : l'une classe
  // l'évolution de population Insee 2016-2022, l'autre les loyers et les prix
  // d'achat. Déclarer ça en hreflang aurait annoncé à Google deux traductions
  // l'une de l'autre. La vraie jumelle de `cheapest-cities` est
  // `/classements/villes-moins-cheres`, que la table tête-de-segment ne peut pas
  // exprimer : les deux pages la déclarent à la main via pathAlternates*.
  "villes-qui-grandissent": "Palmarès de démographie sans équivalent EN.",
  // Chemins complets : le contrôle ne lit que les têtes, et `/rankings/[slug]` lui fait croire ces pages couvertes.
  "classements/grandes-villes": "Classement par taille de ville (2026-12-29) sans jumelle EN : la création de pages EN est en pause (HQ-52) ; canonical nu, aucun hreflang déclaré.",
  "classements/villes-moyennes": "Classement par taille de ville (2026-12-29) sans jumelle EN : la création de pages EN est en pause (HQ-52) ; canonical nu, aucun hreflang déclaré.",
  "classements/petites-villes": "Classement par taille de ville (2026-12-29) sans jumelle EN : la création de pages EN est en pause (HQ-52) ; canonical nu, aucun hreflang déclaré.",
  "cheapest-cities": "Jumelle de /classements/villes-moins-cheres, déclarée explicitement par les deux pages (la table ne mappe que les têtes de segment).",
};

// City sub-pages do NOT share their slug across locales: the EN twin of
// /villes/lyon/sante is /cities/lyon/healthcare, not /cities/lyon/sante.
// Translating only the head segment would advertise ~42 000 EN URLs that don't
// exist — worse than shipping no hreflang at all — so the full correspondence
// lives here. Derived from the two route trees (app/villes/[slug]/* and
// app/[locale]/cities/[slug]/*), 39 pairs, both sides generating the same 540
// city slugs (parcs/parks are gated on hasParksData on both sides, so their
// generated sets match too).
//
// `overview` (EN) has no FR entry on purpose: its FR counterpart is the city
// page itself, which already carries its own hreflang pair.
export const FR_TO_EN_CITY_SUB: Record<string, string> = {
  "a-faire": "things-to-do",
  "presidentielle-2027": "2027-election",
  agenda: "calendar",
  air: "air-quality",
  "avis-honnete": "honest-review",
  biodiversite: "biodiversity",
  bruit: "noise",
  climat: "climate",
  "climat-2040": "climate-2040",
  commerces: "retail",
  "connexion-internet": "internet-quality",
  "cout-de-la-vie": "cost-of-living",
  demographie: "demographics",
  eau: "water",
  ecoles: "schools",
  emploi: "employment",
  empreinte: "fingerprint",
  fiscalite: "tax",
  logement: "housing",
  "louer-ou-acheter": "own-vs-rent",
  "mentalite-locale": "local-mindset",
  parcs: "parks",
  "parent-solo": "single-parent",
  profils: "profiles",
  quartiers: "neighbourhoods",
  questions: "questions",
  risques: "natural-risks",
  "s-installer": "get-settled",
  saisons: "seasons",
  sante: "healthcare",
  securite: "safety",
  "services-publics": "public-services",
  sport: "sports-leisure",
  statistiques: "statistics",
  synthese: "synthesis",
  teletravail: "remote-work",
  "tension-locative": "rental-market",
  transports: "transport",
  velo: "cycling",
  vibe: "vibe",
};

const EN_TO_FR_CITY_SUB: Record<string, string> = Object.fromEntries(
  Object.entries(FR_TO_EN_CITY_SUB).map(([fr, en]) => [en, fr])
);

function langPair(frPath: string, enPath: string): Record<string, string> {
  return {
    // Les codes de langue nus d'abord, les régionaux ensuite. `en-US` seul ne
    // cible que les anglophones **des États-Unis** : un lecteur au Royaume-Uni,
    // en Irlande, au Canada ou en Australie ne matche aucun alternate et
    // retombe sur `x-default`, c'est-à-dire sur la page française. Or
    // bestcitiesinfrance.com s'adresse d'abord à des expatriés qui ne sont pas
    // américains. Le layout racine déclarait déjà `fr`/`en` ; les pages, non.
    fr: `${ORIGIN_BY_LOCALE.fr}${frPath}`,
    "fr-FR": `${ORIGIN_BY_LOCALE.fr}${frPath}`,
    en: `${ORIGIN_BY_LOCALE.en}${enPath}`,
    "en-US": `${ORIGIN_BY_LOCALE.en}${enPath}`,
    "x-default": `${ORIGIN_BY_LOCALE.fr}${frPath}`,
  };
}

// hreflang `alternates.languages` map for a FR route path, when an exact EN
// equivalent exists. Returns undefined for FR-only families so the page simply
// omits hreflang rather than advertising a non-existent EN URL.
export function hreflangLanguages(frPath: string): Record<string, string> | undefined {
  const segs = frPath.replace(/^\//, "").split("/");
  const enHead = FR_TO_EN_SEGMENT[segs[0]];
  if (!enHead) return undefined;
  const tail = segs.slice(1);
  if (segs[0] === "villes" && tail.length === 2) {
    const enSub = FR_TO_EN_CITY_SUB[tail[1]];
    if (!enSub) return undefined; // unknown sub-page: no hreflang beats a wrong one
    tail[1] = enSub;
  }
  return langPair(frPath, "/" + [enHead, ...tail].join("/"));
}

// Same, from an EN route path — for the reciprocal hreflang on EN pages.
export function hreflangLanguagesEn(enPath: string): Record<string, string> | undefined {
  const segs = enPath.replace(/^\//, "").split("/");
  const frHead = EN_TO_FR_SEGMENT[segs[0]];
  if (!frHead) return undefined;
  const tail = segs.slice(1);
  if (segs[0] === "cities" && tail.length === 2) {
    const frSub = EN_TO_FR_CITY_SUB[tail[1]];
    if (!frSub) return undefined; // e.g. /cities/lyon/overview — EN-only
    tail[1] = frSub;
  }
  return langPair("/" + [frHead, ...tail].join("/"), enPath);
}

// Ready-made `alternates` for a city sub-page: canonical + the hreflang pair.
// The canonical strings are exactly what the 79 sub-pages wrote by hand before
// (FR relative against metadataBase, EN absolute on the EN origin) — the whole
// point of the helper is that adding `languages` can no longer be forgotten,
// since Next replaces the layout's `alternates` object wholesale as soon as a
// page provides one.
export function cityAlternates(
  frSub: string,
  slug: string,
): { canonical: string; languages: Record<string, string> | undefined } {
  const frPath = `/villes/${slug}/${frSub}`;
  return { canonical: frPath, languages: hreflangLanguages(frPath) };
}

export function cityAlternatesEn(
  enSub: string,
  slug: string,
): { canonical: string; languages: Record<string, string> | undefined } {
  const enPath = `/cities/${slug}/${enSub}`;
  return { canonical: `${ORIGIN_BY_LOCALE.en}${enPath}`, languages: hreflangLanguagesEn(enPath) };
}

// Alternates for a family the segment tables can't derive on their own : celles
// dont c'est le **dernier** segment qui est traduit, pas la tête
// (`/comparer/<pair>/synthese` ↔ `/compare/<pair>/synthesis`).
// `hreflangLanguages*` ne traduit que la tête : elle émettrait
// `/comparer/<pair>/synthesis`, une URL FR qui n'existe pas — et un hreflang
// qui pointe vers un 404 coûte plus cher que pas de hreflang du tout.
// Les deux chemins sont donc donnés explicitement par la page.
export function pathAlternates(
  frPath: string,
  enPath: string,
): { canonical: string; languages: Record<string, string> } {
  return { canonical: frPath, languages: langPair(frPath, enPath) };
}

export function pathAlternatesEn(
  frPath: string,
  enPath: string,
): { canonical: string; languages: Record<string, string> } {
  return { canonical: `${ORIGIN_BY_LOCALE.en}${enPath}`, languages: langPair(frPath, enPath) };
}
