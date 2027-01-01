/**
 * La liste des articles de /actualites, et la seule porte d'entrée pour les lire.
 *
 * Publication à l'heure : un article dont `publishedAt` est dans le futur n'existe nulle part
 * (page, liste, sitemap, flux). Le site étant statique, « maintenant » est l'heure du build :
 * un article daté de 6 h sort avec la publication de 5 h 30 UTC du même jour. Pour programmer un
 * article, il suffit de l'ajouter ici avec sa date.
 *
 * Ajouter un article : un fichier dans `lib/articles/` qui exporte une fonction sans argument
 * renvoyant un `Article`, puis une ligne dans `BUILDERS`. Les chiffres se calculent dans le
 * fichier, depuis les modules de données, jamais à la main.
 */
import type { Article } from "@/lib/articles/types";
import { bretagneCommenceOu } from "@/lib/articles/bretagne-commence-ou";
import { egaliteFemmesHommes } from "@/lib/articles/egalite-femmes-hommes";
import { grandesVilles2027 } from "@/lib/articles/grandes-villes-2027";
import { laProvinceCommenceOu } from "@/lib/articles/la-province-commence-ou";
import { leSudCommenceOu } from "@/lib/articles/le-sud-commence-ou";
import { plusLoinDeLaMer } from "@/lib/articles/plus-loin-de-la-mer";
import { smicLoyerT2 } from "@/lib/articles/smic-loyer-t2";
import { villesSurcotees2027 } from "@/lib/articles/villes-surcotees-2027";

const BUILDERS: (() => Article)[] = [leSudCommenceOu, smicLoyerT2, plusLoinDeLaMer, grandesVilles2027, villesSurcotees2027, bretagneCommenceOu, egaliteFemmesHommes, laProvinceCommenceOu];

export const META_TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

/** Les règles qu'un article doit tenir. Renvoie les manquements, vide si tout va bien. */
export function articleProblems(a: Article): string[] {
  const out: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) out.push("slug invalide");
  if (Number.isNaN(Date.parse(a.publishedAt))) out.push("publishedAt illisible");
  if (!/[+-]\d\d:\d\d$|Z$/.test(a.publishedAt)) out.push("publishedAt sans fuseau");
  if (a.updatedAt && Date.parse(a.updatedAt) < Date.parse(a.publishedAt)) out.push("updatedAt avant publishedAt");
  if (a.metaTitle.length > META_TITLE_MAX) out.push(`metaTitle de ${a.metaTitle.length} caractères (max ${META_TITLE_MAX})`);
  if (a.description.length > DESCRIPTION_MAX) out.push(`description de ${a.description.length} caractères (max ${DESCRIPTION_MAX})`);
  if (a.method.length === 0) out.push("méthode absente");
  if (a.sources.length === 0) out.push("sources absentes");
  const text = JSON.stringify(a);
  if (/[—–]/.test(text)) out.push("tiret long dans le texte");
  if (/undefined|NaN|\bnull\b/.test(text)) out.push("valeur manquante dans le texte (undefined, NaN ou null)");
  const ids = a.blocks.flatMap((b) => (b.type === "h2" ? [b.id] : []));
  if (new Set(ids).size !== ids.length) out.push("deux intertitres ont le même id");
  for (const b of a.blocks) {
    if (b.type === "table") {
      if (b.rows.length === 0) out.push(`tableau vide : ${b.caption}`);
      if (b.rows.some((r) => r.length !== b.head.length)) out.push(`tableau mal formé : ${b.caption}`);
    }
  }
  return out;
}

let cache: Article[] | null = null;

/** Tous les articles, du plus récent au plus ancien, programmés compris. */
export function allArticles(): Article[] {
  if (cache) return cache;
  const list = BUILDERS.map((build) => build());
  const slugs = new Set<string>();
  for (const a of list) {
    if (slugs.has(a.slug)) throw new Error(`Article en double : ${a.slug}`);
    slugs.add(a.slug);
    const problems = articleProblems(a);
    if (problems.length > 0) throw new Error(`Article ${a.slug} : ${problems.join(" ; ")}`);
  }
  cache = list.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return cache;
}

/** `ARTICLES_PREVIEW=1 npm run dev` montre aussi les articles programmés. Jamais en production. */
const PREVIEW = process.env.ARTICLES_PREVIEW === "1";

/** Les articles en ligne à l'instant `now` (l'heure du build par défaut). */
export function publishedArticles(now: number = Date.now()): Article[] {
  return PREVIEW ? allArticles() : allArticles().filter((a) => Date.parse(a.publishedAt) <= now);
}

export function getArticle(slug: string, now: number = Date.now()): Article | null {
  return publishedArticles(now).find((a) => a.slug === slug) ?? null;
}

export const articlePath = (a: Pick<Article, "slug">) => `/actualites/${a.slug}`;

/** Date de dernière modification à déclarer (sitemap, données structurées). */
export const articleModified = (a: Article) => a.updatedAt ?? a.publishedAt;

const DATE_FR = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const TIME_FR = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

/** « 1 janvier 2027 » → « 1er janvier 2027 ». */
export function articleDate(iso: string): string {
  return DATE_FR.format(new Date(iso)).replace(/^1 /, "1er ");
}

/** « 06 h 00 ». */
export function articleTime(iso: string): string {
  return TIME_FR.format(new Date(iso)).replace(":", " h ");
}
