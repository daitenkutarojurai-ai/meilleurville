import { articleModified, articlePath, publishedArticles } from "@/lib/articles";
import { latestVideoDate, liveVideoDetails } from "@/lib/videos";
import { embedUrl, thumbnailUrl, videoDescription, watchPath, xmlText } from "@/lib/video-pages";
import { MetadataRoute } from "next";
import { CITIES_SEED } from "@/data/cities-seed";
import { CITIES_LIGHT } from "@/lib/cities-light";
import { RANKING_META } from "@/lib/rankings";
import { GUIDES } from "@/data/guides";
import { EN_GUIDES, EN_GUIDE_CATEGORIES } from "@/data/guides-en";
import { SEO_PAIRS } from "@/lib/comparer-pairs";
import { SEO_TRIPLETS } from "@/lib/comparer-triplets";
import { QUITTER_PAIRS, pairToSlug } from "@/lib/quitter-pairs";
import { METRO_REGIONS, regionToSlug } from "@/lib/regions";
import { deptToSlug } from "@/lib/dept-slug";
import { GUIDE_CATEGORIES } from "@/lib/guide-categories";
import { TAG_SLUGS } from "@/lib/guide-tags";
import { TAG_SLUGS_EN } from "@/lib/guide-tags-en";
import { RED_FLAG_THEME_SLUGS } from "@/lib/red-flag-themes";
import { commonOriginSlugs } from "@/lib/people-like-you";
import { cityPhoto, guideCityPhoto } from "@/lib/city-images";
import { VACATION_PROFILES } from "@/lib/vacation-fit";
import { ACTIVITIES } from "@/lib/vacation-activities";
import { MONTHS } from "@/lib/vacation-seasons";
import { CROSSINGS } from "@/lib/vacation-crossing";
import { OWNER_RANKING_SLUGS } from "@/lib/owner-rankings";
import { hasParksData } from "@/lib/city-parks";
import { getPoliticalLean } from "@/lib/political-lean";
import { hasBiodiversityData, BIODIVERSITY_PAGES_LIVE } from "@/lib/biodiversity";

/** F62 — une URL de biodiversité n'existe que si la ville est collectée ET si
 *  les deux routes sont dégarées. Le second terme manquait : pendant que les
 *  pages étaient en `page.pending.tsx`, le sitemap a annoncé une URL par ville
 *  déjà collectée, soit 302 côté FR et 302 côté EN pointant vers des 404 — le
 *  même angle mort que la carte 🦋 de CityProfile, corrigée le 2026-08-04 sans
 *  que le sitemap le soit. Les deux conditions vivent désormais ici. */
const emitsBiodiversity = (slug: string) =>
  BIODIVERSITY_PAGES_LIVE && hasBiodiversityData(slug);
import { PROFILE_PAGES } from "@/lib/profile-pages";
import { EXPAT_COUNTRIES } from "@/lib/expat-return";
import { isEnNoindexPath } from "@/lib/en-index-policy";
import { isFrNoindexPath } from "@/lib/fr-index-policy";
import { AGENDA_REFRESHED_AT } from "@/lib/city-agenda-feed";

// Locale-aware sitemap. Each Vercel project sets NEXT_PUBLIC_DEFAULT_LOCALE and
// (optionally) NEXT_PUBLIC_BASE_URL — the FR project emits FR URLs at
// mavilleideale.fr, the EN project emits EN URLs at bestcitiesinfrance.com.
const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as "fr" | "en";
const FR_URL = process.env.NEXT_PUBLIC_BASE_URL_FR ?? "https://www.mavilleideale.fr";
const EN_URL = process.env.NEXT_PUBLIC_BASE_URL_EN ?? "https://bestcitiesinfrance.com";
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? (DEFAULT_LOCALE === "en" ? EN_URL : FR_URL);
const IS_EN = DEFAULT_LOCALE === "en";

export const dynamic = "force-static";

// Honest lastModified values per content family.
// Bump these when the underlying source actually changes.
// Restées au 2026-05-24 pendant six mois alors que le seed bougeait (dernier ajout de
// ville le 2026-10-15) : 2 597 des 4 121 URL du sitemap EN annonçaient cette date.
// 2026-11-24 = millésime 2027 des titres de fiches, paires et classements, au lendemain
// du bloc « En bref » sur les 593 fiches.
const CITY_DATA_UPDATED = new Date("2026-11-24"); // seed, scores ou gabarit des pages ville/paire
const RANKING_UPDATED = new Date("2026-11-24");
// Pages sans module de données daté (outils, pages éditoriales) : date posée à la main.
// Une page qui classe les villes du seed prend CITY_DATA_UPDATED, pas celle-ci (HQ-153).
const STATIC_UPDATED = new Date("2026-05-24");
// F71 : les agendas ouverts à l'index et /actualites changent à chaque relevé OpenAgenda.
const AGENDA_UPDATED = new Date(AGENDA_REFRESHED_AT);
const LEGAL_UPDATED = new Date("2026-05-19"); // cgu/confidentialite/mentions-legales
// /videos change à chaque vidéo mise en ligne : la date de la dernière sortie déjà passée.
const VIDEOS_UPDATED = new Date(latestVideoDate() ?? "2026-12-31");

// Order MUST stay stable per locale — the sitemap chunk URL is /sitemap/<index>.xml,
// and that URL is what's listed in robots.txt + (eventually) Search Console.
// EN chunk list is a strict subset (no guides, no per-city sub-pages yet).
const SITEMAP_CHUNKS_FR = [
  "static",
  "guides",
  "cities",
  "city-sub",
  "comparer",
  "comparer-regions",
  "comparer-departements",
  "classements",
  "regions",
  "departements",
  "tags",
  "red-flags",
  "calculator",
  "gentrification",
  "quitter",
  "cout-menage",
  "vacances",
  "badges",
] as const;

const SITEMAP_CHUNKS_EN = [
  "en-static",
  "en-cities",
  "en-rankings",
  "en-regions",
  "en-departments",
  "en-city-sub",
  "en-compare",
  "en-compare-regions",
  "en-guides",
  "en-for-who",
  "en-red-flags",
  "en-vacations",
  "en-quiz",
  "en-calculators",
  "en-quality-of-life",
  "en-moving-from",
  "en-gentrification",
  "en-thematic-macro",
  "en-geographic-zones",
  "en-tags",
  // Ajouté en queue de liste : l'index d'un chunk est son URL publique
  // (/sitemap/<index>.xml, annoncée dans robots.txt), donc une insertion au
  // milieu renuméroterait tous les chunks suivants.
  "en-compare-departments",
] as const;

const SITEMAP_CHUNKS = IS_EN ? SITEMAP_CHUNKS_EN : SITEMAP_CHUNKS_FR;

/** Number of sitemap chunks for the active locale — consumed by robots.ts
 *  so the advertised chunk URLs always match what generateSitemaps emits. */
export const SITEMAP_CHUNK_COUNT = SITEMAP_CHUNKS.length;

type Chunk = (typeof SITEMAP_CHUNKS_FR)[number] | (typeof SITEMAP_CHUNKS_EN)[number];

export async function generateSitemaps() {
  return SITEMAP_CHUNKS.map((_, id) => ({ id }));
}

function chunkAt(id: number): Chunk | null {
  return SITEMAP_CHUNKS[id] ?? null;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function staticSection(): MetadataRoute.Sitemap {
  return [
    // L'accueil montre le dernier guide, le dernier article, la dernière vidéo et les notes du
    // seed : sa date est la plus récente des quatre (HQ-153 ; elle restait au 2026-05-24).
    { url: BASE_URL, lastModified: homeUpdated(), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/quiz-compatibilite`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/expat-retour`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/expat-retour/quiz`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    // Une fiche par pays, dérivée de EXPAT_COUNTRIES : la liste codée en dur
    // avait déjà dérivé (Côte d'Ivoire et Japon manquaient au sitemap alors
    // que leurs pages existaient). Même correctif que PROFILE_SLUGS plus bas.
    ...EXPAT_COUNTRIES.map((c) => ({
      url: `${BASE_URL}/expat-retour/depuis-${c.slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${BASE_URL}/vivre-avec`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/vivre-avec/1500-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/vivre-avec/2000-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/vivre-avec/2500-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/vivre-avec/3000-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/vivre-avec/4000-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/vivre-avec/5000-euros`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/pour-qui`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    // Derived from PROFILE_PAGES — the same list /pour-qui/[profil] builds its
    // static params from. Kept hardcoded, a new profile shipped a route with no
    // sitemap entry; the two lists happened to agree today, which is luck, not a
    // guarantee.
    ...PROFILE_PAGES.map((p) => ({
      url: `${BASE_URL}/pour-qui/${p.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${BASE_URL}/salaire-equivalent`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/macro-region`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/macro-region/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/macro-region/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/macro-region/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/macro-region/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/macro-region/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/macro-region/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/simulateur-achat`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/portraits-types`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/future-you`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/people-like-you`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/climat-2040-timelapse`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/city-match`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/parent-solo`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/orientation-politique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/presidentielle-2027`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/actualites`, lastModified: AGENDA_UPDATED, changeFrequency: "daily", priority: 0.8 },
    // Articles datés de /actualites : seuls ceux déjà en ligne à l'heure du build ont une URL.
    ...publishedArticles().map((a) => ({
      url: `${BASE_URL}${articlePath(a)}`,
      lastModified: new Date(articleModified(a)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${BASE_URL}/videos`, lastModified: VIDEOS_UPDATED, changeFrequency: "weekly", priority: 0.6 },
    // Une page par vidéo déjà en ligne (HQ-152), avec sa fiche de sitemap vidéo : mêmes vidéos que
    // le `generateStaticParams` de /videos/[id]. `player_loc` et non `content_loc` : le fichier est
    // chez YouTube, la page n'en montre que le lecteur. Next n'échappe pas ces champs, d'où `xmlText`.
    ...liveVideoDetails().map((v) => ({
      url: `${BASE_URL}${watchPath(v.id)}`,
      lastModified: new Date(v.live),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      videos: [
        {
          title: xmlText(v.title),
          thumbnail_loc: thumbnailUrl(v),
          description: xmlText(videoDescription(v)),
          player_loc: embedUrl(v.id),
          ...(v.duration ? { duration: v.duration } : {}),
          publication_date: v.live,
        },
      ],
    })),
    { url: `${BASE_URL}/projection-5ans`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/copilot`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/quitter`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cout-menage`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/louer-ou-acheter`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/depuis-paris`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/depuis`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    ...["lyon","marseille","bordeaux","toulouse","nice","nantes","strasbourg","montpellier","lille","grenoble","rennes","reims","dijon","metz","nancy","rouen","caen","angers","tours","le-havre","brest","annecy","pau","bayonne","clermont-ferrand","besancon"].map((slug) => ({
      url: `${BASE_URL}/depuis/${slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.72,
    })),
    ...commonOriginSlugs(CITIES_LIGHT, 24).map((slug) => ({
      url: `${BASE_URL}/ou-vont-les-gens/${slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.72,
    })),
    { url: `${BASE_URL}/environnement`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/environnement/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/environnement/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/environnement/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/environnement/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/environnement/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/environnement/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/sante`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/sante/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sante/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sante/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sante/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sante/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sante/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/emploi/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/emploi/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.95 },
    { url: `${BASE_URL}/cadre-de-vie/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/cadre-de-vie/personnaliser`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/velo`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/velo/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/velo/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/velo/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/velo/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/velo/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/velo/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/securite/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/securite/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/villes-qui-grandissent`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/demographie/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/demographie/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/palmares/personnaliser`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/palmares/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/palmares/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/services-publics/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/services-publics/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    // F62 — hub national de la composante « zones protégées » (540 villes
    // mesurées, BD TOPO / MNHN). Jumelle EN : /protected-areas.
    { url: `${BASE_URL}/espaces-proteges`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    // F63 — qualité de l'air mesurée en station (AEE / LCSQA). Jumelle EN : /air-quality.
    { url: `${BASE_URL}/qualite-de-l-air`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/tension-locative`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/tension-locative/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/tension-locative/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/tension-locative/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/tension-locative/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/tension-locative/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/tension-locative/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/sport/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/sport/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/internet/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/internet/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/risques/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/risques/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/commerces/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/commerces/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/villes`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/avis`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/classements`, lastModified: RANKING_UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/comparer`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/methode`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/red-flags`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/guides`, lastModified: latestGuideUpdate(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/leaderboard`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/parcs`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/contact`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/donnees`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/presse`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/synthese`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/regions`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/departements`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/carte`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/faq`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/glossaire`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/calendrier-immobilier`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/outils`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/vibe`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/recherche`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/sommaire`, lastModified: latestGuideUpdate(), changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE_URL}/mentions-legales`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/confidentialite`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/cgu`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
  ];
}

/** La plus récente de plusieurs dates déjà connues : aucune n'est inventée ici. */
function latestOf(...dates: Date[]): Date {
  return new Date(Math.max(...dates.map((d) => d.getTime())));
}

function homeUpdated(): Date {
  return latestOf(
    CITY_DATA_UPDATED,
    latestGuideUpdate(),
    VIDEOS_UPDATED,
    ...publishedArticles().map((a) => new Date(articleModified(a))),
  );
}

function latestGuideUpdate(): Date {
  const max = GUIDES.reduce((acc, g) => {
    const t = new Date(g.updatedAt).getTime();
    return t > acc ? t : acc;
  }, 0);
  return max ? new Date(max) : STATIC_UPDATED;
}

function guideSection(): MetadataRoute.Sitemap {
  const categories: MetadataRoute.Sitemap = GUIDE_CATEGORIES.map((c) => ({
    url: `${BASE_URL}/guides/categorie/${c.id}`,
    lastModified: latestGuideUpdate(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));
  return categories.concat(GUIDES.map((g) => {
    const hero = guideCityPhoto(g.slug, g.relatedCities);
    return {
      url: `${BASE_URL}/guides/${g.slug}`,
      lastModified: new Date(g.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(hero ? { images: [`${BASE_URL}${hero.photo.hero.src}`] } : {}),
    };
  }));
}

function citySection(): MetadataRoute.Sitemap {
  return CITIES_SEED.map((city) => {
    const photo = cityPhoto(city.slug);
    return {
      url: `${BASE_URL}/villes/${city.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      // Image sitemap: declares the Commons photo rendered in the city hero.
      ...(photo ? { images: [`${BASE_URL}${photo.hero.src}`] } : {}),
    };
  });
}

function citySubSection(): MetadataRoute.Sitemap {
  return CITIES_SEED.flatMap((city) => [
    {
      url: `${BASE_URL}/villes/${city.slug}/quartiers`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/climat`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/transports`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/ecoles`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/fiscalite`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/saisons`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/teletravail`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/avis-honnete`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/louer-ou-acheter`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/climat-2040`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/empreinte`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/risques`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/eau`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/air`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/bruit`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/sante`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/emploi`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/velo`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/securite`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/demographie`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/services-publics`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/commerces`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/statistiques`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/a-faire`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/synthese`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/s-installer`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/logement`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/connexion-internet`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/profils`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/questions`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/agenda`,
      lastModified: AGENDA_UPDATED,
      changeFrequency: "daily" as const,
      priority: 0.65,
    },
    ...(getPoliticalLean(city.slug)
      ? [
          {
            url: `${BASE_URL}/villes/${city.slug}/presidentielle-2027`,
            lastModified: CITY_DATA_UPDATED,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          },
        ]
      : []),
    {
      url: `${BASE_URL}/villes/${city.slug}/mentalite-locale`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/tension-locative`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/sport`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/vibe`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/cout-de-la-vie`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/villes/${city.slug}/parent-solo`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    // F59 — parks sub-page. Only cities whose OSM crawl has landed emit a URL:
    // no page = no sitemap entry, so no soft-404 risk while the crawl catches up.
    ...(hasParksData(city.slug)
      ? [
          {
            url: `${BASE_URL}/villes/${city.slug}/parcs`,
            lastModified: CITY_DATA_UPDATED,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : []),
    // F62 — biodiversity sub-page, same conditional rule: the route only exists
    // for cities the GBIF crawl has covered, so the URL only exists for those.
    ...(emitsBiodiversity(city.slug)
      ? [
          {
            url: `${BASE_URL}/villes/${city.slug}/biodiversite`,
            lastModified: CITY_DATA_UPDATED,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : []),
  ]);
}

function comparerSection(): MetadataRoute.Sitemap {
  return [
    ...SEO_PAIRS.map(([a, b]) => ({
      url: `${BASE_URL}/comparer/${a}-vs-${b}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...SEO_PAIRS.map(([a, b]) => ({
      url: `${BASE_URL}/comparer/${a}-vs-${b}/synthese`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    ...SEO_TRIPLETS.map(([a, b, c]) => ({
      url: `${BASE_URL}/comparer/${a}-vs-${b}-vs-${c}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
    ...SEO_TRIPLETS.map(([a, b, c]) => ({
      url: `${BASE_URL}/comparer/${a}-vs-${b}-vs-${c}/synthese`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

function comparerRegionsSection(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/comparer-regions`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];
  for (let i = 0; i < METRO_REGIONS.length; i++) {
    for (let j = i + 1; j < METRO_REGIONS.length; j++) {
      const slug = `${regionToSlug(METRO_REGIONS[i])}-vs-${regionToSlug(METRO_REGIONS[j])}`;
      entries.push({
        url: `${BASE_URL}/comparer-regions/${slug}`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.55,
      });
      entries.push({
        url: `${BASE_URL}/comparer-regions/${slug}/synthese`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }
  }
  return entries;
}

function comparerDepartementsSection(): MetadataRoute.Sitemap {
  // Intra-region department pairs — mirrors generateStaticParams in
  // app/comparer-departements/[pair]/page.tsx (390 pairs).
  const byRegion: Record<string, string[]> = {};
  for (const c of CITIES_SEED) {
    (byRegion[c.region] ??= []).includes(c.department) || byRegion[c.region].push(c.department);
  }
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/comparer-departements`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];
  for (const depts of Object.values(byRegion)) {
    const sorted = [...depts].sort((a, b) => a.localeCompare(b, "fr"));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        entries.push({
          url: `${BASE_URL}/comparer-departements/${deptToSlug(sorted[i])}-vs-${deptToSlug(sorted[j])}`,
          lastModified: CITY_DATA_UPDATED,
          changeFrequency: "monthly" as const,
          priority: 0.5,
        });
      }
    }
  }
  return entries;
}

// Classements qui ne sont ni des RANKING_META ni des owner scores : chacun a sa
// propre page écrite à la main sous app/classements/, donc rien ne permet de les
// dériver. À tenir à jour en ajoutant une page ici.
const STANDALONE_RANKING_SLUGS = [
  "meilleur-rapport-qualite-prix",
  "villes-sous-cotees",
  "villes-moins-cheres",
  "grandes-villes",
  "villes-moyennes",
  "petites-villes",
  // Hors index jusqu'à sa sortie : `isFrNoindexPath` la retire du sitemap d'ici là.
  "egalite-femmes-hommes",
];

function classementsSection(): MetadataRoute.Sitemap {
  // Les classements owner scores (F16) sont dérivés de lib/owner-rankings : la
  // liste était recopiée ici et avait déjà divergé. Pas de cycle d'import à
  // craindre — owner-rankings ne dépend que de cities-seed, que ce fichier
  // importe déjà.
  const ownerSlugs = [...OWNER_RANKING_SLUGS, ...STANDALONE_RANKING_SLUGS];
  return [
    ...Object.keys(RANKING_META).map((slug) => ({
      url: `${BASE_URL}/classements/${slug}`,
      lastModified: RANKING_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...ownerSlugs.map((slug) => ({
      url: `${BASE_URL}/classements/${slug}`,
      lastModified: RANKING_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  ];
}

function regionsSection(): MetadataRoute.Sitemap {
  const regions = [...new Set(CITIES_SEED.map((c) => c.region))];
  return regions.flatMap((r) => [
    {
      url: `${BASE_URL}/regions/${slugify(r)}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/regions/${slugify(r)}/synthese`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.72,
    },
  ]);
}

function tagsSection(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/tags`, lastModified: latestGuideUpdate(), changeFrequency: "weekly", priority: 0.6 },
    ...TAG_SLUGS.map((slug) => ({
      url: `${BASE_URL}/tags/${slug}`,
      lastModified: latestGuideUpdate(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}

function enTagsSection(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/tags`, lastModified: latestGuideUpdate(), changeFrequency: "weekly", priority: 0.6 },
    ...TAG_SLUGS_EN.map((slug) => ({
      url: `${BASE_URL}/tags/${slug}`,
      lastModified: latestGuideUpdate(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}

function redFlagsSection(): MetadataRoute.Sitemap {
  const cityFiches = CITIES_SEED.map((city) => ({
    url: `${BASE_URL}/red-flags/${city.slug}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.55,
  }));
  // F4 — Thematic red-flag pages
  const themes = RED_FLAG_THEME_SLUGS.map((slug) => ({
    url: `${BASE_URL}/red-flags/${slug}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  return [...themes, ...cityFiches];
}

function gentrificationSection(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/gentrification`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/gentrification/carte`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...CITIES_SEED.map((city) => ({
      url: `${BASE_URL}/gentrification/${city.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

function calculatorSection(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/calculateur-cout-reel`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    ...CITIES_SEED.map((city) => ({
      url: `${BASE_URL}/calculateur-cout-reel/${city.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

function departementsSection(): MetadataRoute.Sitemap {
  const depts = [...new Set(CITIES_SEED.map((c) => c.department))];
  return depts.flatMap((d) => [
    {
      url: `${BASE_URL}/departements/${slugify(d)}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    },
    {
      url: `${BASE_URL}/departements/${slugify(d)}/fiscalite`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/departements/${slugify(d)}/synthese`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ]);
}

// ----- EN sitemap sections -----
// Mirrors the EN app/[locale]/ tree. Only routes that actually exist on the EN
// build are emitted, so Google never sees a 404 from the sitemap.

function enStaticSection(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/`, lastModified: latestOf(CITY_DATA_UPDATED, latestEnGuideUpdate()), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/cities`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/rankings`, lastModified: RANKING_UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/leaderboard`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/regions`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE_URL}/departments`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/parks`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/compare`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE_URL}/guides`, lastModified: latestEnGuideUpdate(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/map`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/contact`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/faq`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/methodology`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/reviews`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/press`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/legal-notice`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/privacy-policy`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/from-paris`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/gentrification`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/environment`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    // F62 — EN twin of /espaces-proteges.
    { url: `${BASE_URL}/protected-areas`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    // F63 — EN twin of /qualite-de-l-air.
    { url: `${BASE_URL}/air-quality`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/cycling`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/sport`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/sport/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/sport/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/sport/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/sport/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/sport/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/sport/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/rental-tension/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/rental-tension/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/internet-quality/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/internet-quality/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/natural-risks/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/natural-risks/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/retail-coverage/cote-atlantique`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage/arc-mediterraneen`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage/arc-alpin`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage/sud-ouest-gascon`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage/vallee-du-rhone`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/retail-coverage/ile-de-france-elargie`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/political-leaning`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/weekend-getaways`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    ...["lyon","marseille","bordeaux","toulouse","nice","nantes","strasbourg","montpellier","lille","grenoble","rennes","reims","dijon","metz","nancy","rouen","caen","angers","tours","le-havre","brest","annecy","pau","bayonne","clermont-ferrand","besancon"].map((slug) => ({
      url: `${BASE_URL}/weekend-getaways/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${BASE_URL}/own-vs-rent`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/healthcare`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/safety`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/employment`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/demographics`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/public-services`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.65 },
    { url: `${BASE_URL}/expat-return`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/expat-return/from-suisse`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/expat-return/from-luxembourg`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/expat-return/from-belgique`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/expat-return/from-royaume-uni`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/expat-return/from-canada`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/expat-return/from-etats-unis`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/tools`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/geographic-zones`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/overall-ranking`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/synthesis`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/glossary`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/site-index`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.5 },
    // `/quality-of-life` n'est PAS listé ici : il est émis par
    // enQualityOfLifeSection() avec ses six macro-régions. Il l'était aux deux
    // endroits, avec des changeFrequency et des priority différentes — un même
    // URL déclaré deux fois dans le sitemap avec des signaux contradictoires.
    { url: `${BASE_URL}/data-sources`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.55 },
    { url: `${BASE_URL}/property-calendar`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/moving-from`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    ...commonOriginSlugs(CITIES_LIGHT, 24).map((slug) => ({
      url: `${BASE_URL}/leaving/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${BASE_URL}/climate-2040-timelapse`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/community-profiles`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/single-parent`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/search`, lastModified: STATIC_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/cheapest-cities`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE_URL}/best-value-cities`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE_URL}/niche-rankings`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/niche-rankings/air-quality`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/quietest`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/safest-for-women`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/night-safety`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/car-free`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/remote-work`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/heatwave-resistant`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/social-capital`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/young-professionals`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
    { url: `${BASE_URL}/niche-rankings/families`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly", priority: 0.65 },
  ];
}

function enCitySection(): MetadataRoute.Sitemap {
  return CITIES_SEED.map((city) => {
    const photo = cityPhoto(city.slug);
    return {
      url: `${BASE_URL}/cities/${city.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(photo ? { images: [`${BASE_URL}${photo.hero.src}`] } : {}),
    };
  });
}

function enRankingsSection(): MetadataRoute.Sitemap {
  return Object.keys(RANKING_META).map((slug) => ({
    url: `${BASE_URL}/rankings/${slug}`,
    lastModified: RANKING_UPDATED,
    changeFrequency: "weekly",
    priority: 0.8,
  }));
}

function enRegionsSection(): MetadataRoute.Sitemap {
  const regions = [...new Set(CITIES_SEED.map((c) => c.region).filter(Boolean) as string[])];
  return regions.flatMap((r) => [
    {
      url: `${BASE_URL}/regions/${slugify(r)}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/regions/${slugify(r)}/synthesis`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.72,
    },
  ]);
}

function enDepartmentsSection(): MetadataRoute.Sitemap {
  const depts = [...new Set(CITIES_SEED.map((c) => c.department).filter(Boolean) as string[])];
  // Mirrors departementsSection(): hub + tax + synthesis, one triplet per
  // department, so both locales advertise the same department depth.
  return depts.flatMap((d) => [
    {
      url: `${BASE_URL}/departments/${slugify(d)}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/departments/${slugify(d)}/tax`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/departments/${slugify(d)}/synthesis`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ]);
}

function enCitySubSection(): MetadataRoute.Sitemap {
  const subs = [
    "climate", "transport", "schools", "cost-of-living", "healthcare",
    "safety", "air-quality", "employment", "natural-risks", "noise",
    "water", "demographics", "public-services", "cycling", "own-vs-rent",
    "remote-work", "tax", "honest-review", "climate-2040", "overview",
    "get-settled", "housing", "fingerprint", "profiles", "vibe",
    "internet-quality", "seasons", "neighbourhoods", "synthesis",
    "questions", "calendar", "local-mindset", "rental-market",
    "sports-leisure", "things-to-do", "statistics", "retail",
    "single-parent",
  ] as const;
  return CITIES_SEED.flatMap((c) => {
    const base = subs.map((sub) => ({
      url: `${BASE_URL}/cities/${c.slug}/${sub}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    }));
    // F59 — same conditional emission as the FR side: only cities the crawl
    // has already reached get a /parks URL. As batches land, they pop in.
    if (hasParksData(c.slug)) {
      base.push({
        url: `${BASE_URL}/cities/${c.slug}/parks`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.55,
      });
    }
    // Twin of /villes/[slug]/presidentielle-2027, same condition (a 2022 result).
    if (getPoliticalLean(c.slug)) {
      base.push({
        url: `${BASE_URL}/cities/${c.slug}/2027-election`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.55,
      });
    }
    // F62 — EN twin of /villes/[slug]/biodiversite, emitted under the same
    // condition so the hreflang pair is always complete or always absent.
    if (emitsBiodiversity(c.slug)) {
      base.push({
        url: `${BASE_URL}/cities/${c.slug}/biodiversity`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.55,
      });
    }
    return base;
  });
}

function enCompareSection(): MetadataRoute.Sitemap {
  return [
    ...SEO_PAIRS.map(([a, b]) => ({
      url: `${BASE_URL}/compare/${a}-vs-${b}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    // Jumelle EN de /comparer/<pair>/synthese — même jeu de paires des deux
    // côtés, sinon le hreflang de la FR pointerait vers une URL absente.
    ...SEO_PAIRS.map(([a, b]) => ({
      url: `${BASE_URL}/compare/${a}-vs-${b}/synthesis`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
    ...SEO_TRIPLETS.map(([a, b, c]) => ({
      url: `${BASE_URL}/compare/${a}-vs-${b}-vs-${c}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
    ...SEO_TRIPLETS.map(([a, b, c]) => ({
      url: `${BASE_URL}/compare/${a}-vs-${b}-vs-${c}/synthesis`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}

function enCompareRegionsSection(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/compare-regions`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];
  for (let i = 0; i < METRO_REGIONS.length; i++) {
    for (let j = i + 1; j < METRO_REGIONS.length; j++) {
      const slug = `${regionToSlug(METRO_REGIONS[i])}-vs-${regionToSlug(METRO_REGIONS[j])}`;
      entries.push({
        url: `${BASE_URL}/compare-regions/${slug}`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.55,
      });
      entries.push({
        url: `${BASE_URL}/compare-regions/${slug}/synthesis`,
        lastModified: CITY_DATA_UPDATED,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      });
    }
  }
  return entries;
}

function enCompareDepartmentsSection(): MetadataRoute.Sitemap {
  // Intra-region department pairs — mirrors generateStaticParams in
  // app/[locale]/compare-departments/[pair]/page.tsx, itself a mirror of the FR
  // route, so both locales emit the same 390 pairs.
  const byRegion: Record<string, string[]> = {};
  for (const c of CITIES_SEED) {
    (byRegion[c.region] ??= []).includes(c.department) || byRegion[c.region].push(c.department);
  }
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/compare-departments`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];
  for (const depts of Object.values(byRegion)) {
    const sorted = [...depts].sort((a, b) => a.localeCompare(b, "fr"));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        entries.push({
          url: `${BASE_URL}/compare-departments/${deptToSlug(sorted[i])}-vs-${deptToSlug(sorted[j])}`,
          lastModified: CITY_DATA_UPDATED,
          changeFrequency: "monthly" as const,
          priority: 0.5,
        });
      }
    }
  }
  return entries;
}

function latestEnGuideUpdate(): Date {
  const max = EN_GUIDES.reduce((acc, g) => {
    const t = new Date(g.updatedAt).getTime();
    return t > acc ? t : acc;
  }, 0);
  return max ? new Date(max) : STATIC_UPDATED;
}

function enGuidesSection(): MetadataRoute.Sitemap {
  // Dérivé de EN_GUIDE_CATEGORIES, la même source que le
  // `generateStaticParams` de app/[locale]/guides/category/[category] : les six
  // catégories EN ne sont pas les sept du FR (le corpus anglais est natif, pas
  // traduit), donc une liste recopiée ici dériverait au premier ajout.
  const categories: MetadataRoute.Sitemap = Object.keys(EN_GUIDE_CATEGORIES).map((id) => ({
    url: `${BASE_URL}/guides/category/${id}`,
    lastModified: latestEnGuideUpdate(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));
  return categories.concat(EN_GUIDES.map((g) => {
    const hero = guideCityPhoto(g.slug, g.relatedCities);
    return {
      url: `${BASE_URL}/guides/${g.slug}`,
      lastModified: new Date(g.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(hero ? { images: [`${BASE_URL}${hero.photo.hero.src}`] } : {}),
    };
  }));
}

// MUST mirror EN_PROFILES[].enSlug in app/[locale]/for-who/[slug]/page.tsx.
// It drifted: "first-time-buyers" and "single-parents" (the EN twin of the F58
// parent-solo work) shipped as routes with no sitemap entry. Kept as a literal
// because EN_PROFILES is local to a page module and Next rejects arbitrary
// extra exports from page.tsx — so when you add a profile there, add it here.
const EN_FOR_WHO_SLUGS = [
  "families", "young-professionals", "retirees", "freelancers", "remote-workers",
  "students", "car-free", "premium", "women-solo", "couples", "returning-expats",
  "first-time-buyers", "single-parents",
] as const;

const EN_RED_FLAG_THEME_SLUGS = [
  "buyers-remorse", "car-dependent", "beautiful-brutal-summers", "chronic-air-pollution",
  "natural-hazards", "noise-nightmare", "water-stress", "medical-desert",
  "chronic-unemployment", "quality-of-life-stretched", "cost-explosion",
  "public-services-desert", "anti-cycling", "sports-poor-cities", "critical-ageing",
  "tense-nights", "harsh-winters", "daily-traffic-jams", "young-workers-leaving",
  "theft-burglary", "cultural-desert", "parking-nightmare", "mono-tourism-dependence",
  "heavy-property-tax", "unfindable-rentals", "childcare-shortage",
  "coastal-erosion", "patchy-internet", "shrinking-job-markets", "cities-emptying-out", "few-children-cities", "arrivals-high-rents",
] as const;

function enRedFlagsSection(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/red-flags`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.75 },
    { url: `${BASE_URL}/red-flags/themes`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.7 },
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/red-flags/${c.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
    ...EN_RED_FLAG_THEME_SLUGS.map((slug) => ({
      url: `${BASE_URL}/red-flags/themes/${slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}

function enForWhoSection(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/for-who`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.75 },
    ...EN_FOR_WHO_SLUGS.map((slug) => ({
      url: `${BASE_URL}/for-who/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}

function enVacationsSection(): MetadataRoute.Sitemap {
  const EN_MONTH_SLUGS = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ];
  // Dérivé de lib/vacation-activities, comme PROFILE_SLUGS l'est de
  // VACATION_PROFILES depuis F61 : c'est ACTIVITIES qui pilote les
  // generateStaticParams des deux routes (FR /vacances/activite/[activite] et
  // EN /vacations/activity/[activity]). La liste recopiée coïncidait encore,
  // mais elle était le dernier endroit du bloc vacances où elle pouvait dériver.
  const ACTIVITY_SLUGS: readonly string[] = ACTIVITIES;
  const PROFILE_SLUGS = VACATION_PROFILES;
  const REGION_SLUGS = [
    "auvergne-rhone-alpes", "bourgogne-franche-comte", "bretagne",
    "centre-val-de-loire", "corse", "grand-est", "hauts-de-france",
    "ile-de-france", "normandie", "nouvelle-aquitaine", "occitanie",
    "pays-de-la-loire", "provence-alpes-cote-d-azur",
    "la-reunion", "martinique", "guadeloupe", "guyane", "mayotte",
  ];
  return [
    {
      url: `${BASE_URL}/vacations`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...EN_MONTH_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacations/month/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...ACTIVITY_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacations/activity/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...PROFILE_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacations/profile/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    // Croisement mois × profil (12 × 7), jumelle EN de /vacances/ou-partir.
    // Même liste que le generateStaticParams de la route — le slug EN est porté
    // par `Crossing.enSlug`, il ne se devine pas depuis le slug FR.
    ...CROSSINGS.map((c) => ({
      url: `${BASE_URL}/vacations/where-to-go/${c.enSlug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...REGION_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacations/region/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/vacations/${c.slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

function enGentrificationSection(): MetadataRoute.Sitemap {
  return CITIES_SEED.map((c) => ({
    url: `${BASE_URL}/gentrification/${c.slug}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.55,
  }));
}

function enQualityOfLifeSection(): MetadataRoute.Sitemap {
  const MACRO_SLUGS = [
    "cote-atlantique", "arc-mediterraneen", "arc-alpin",
    "sud-ouest-gascon", "vallee-du-rhone", "ile-de-france-elargie",
  ] as const;
  return [
    { url: `${BASE_URL}/quality-of-life`, lastModified: CITY_DATA_UPDATED, changeFrequency: "monthly" as const, priority: 0.75 },
    ...MACRO_SLUGS.map((slug) => ({
      url: `${BASE_URL}/quality-of-life/${slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}

function enCalculatorsSection(): MetadataRoute.Sitemap {
  const SALARY_SLUGS = ["1500-euros", "2000-euros", "2500-euros", "3000-euros", "4000-euros", "5000-euros"] as const;
  return [
    { url: `${BASE_URL}/city-match`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.85 },
    { url: `${BASE_URL}/future-you`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${BASE_URL}/people-like-you`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${BASE_URL}/copilot`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${BASE_URL}/projection-5ans`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: `${BASE_URL}/vibe`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.65 },
    { url: `${BASE_URL}/calculator/real-cost`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${BASE_URL}/household-cost`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.75 },
    { url: `${BASE_URL}/simulator/purchase`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${BASE_URL}/salary-equivalent`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${BASE_URL}/living-on`, lastModified: CITY_DATA_UPDATED, changeFrequency: "weekly" as const, priority: 0.75 },
    ...SALARY_SLUGS.map((slug) => ({
      url: `${BASE_URL}/living-on/${slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/calculator/real-cost/${c.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/household-cost/${c.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
  ];
}

function enQuizSection(): MetadataRoute.Sitemap {
  return [
    // Le hub `/quiz` présente les deux outils côte à côte. Il se déclare
    // canonique de lui-même (contrairement au FR `/quiz`, qui est un alias de
    // `/city-match`), donc il a sa place ici — il n'y était pas.
    { url: `${BASE_URL}/quiz`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: `${BASE_URL}/quiz/compatibility`, lastModified: STATIC_UPDATED, changeFrequency: "monthly" as const, priority: 0.8 },
  ];
}

function enMovingFromSection(): MetadataRoute.Sitemap {
  return QUITTER_PAIRS.map(([a, b]) => ({
    url: `${BASE_URL}/moving-from/${a}-to-${b}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
}

function enThematicMacroRegionSection(): MetadataRoute.Sitemap {
  const THEMATIC_SLUGS = [
    "healthcare", "safety", "employment", "environment", "demographics", "public-services", "cycling", "overall-ranking",
  ] as const;
  const MACRO_SLUGS = [
    "cote-atlantique", "arc-mediterraneen", "arc-alpin",
    "sud-ouest-gascon", "vallee-du-rhone", "ile-de-france-elargie",
  ] as const;
  return THEMATIC_SLUGS.flatMap((section) =>
    MACRO_SLUGS.map((macro) => ({
      url: `${BASE_URL}/${section}/${macro}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    }))
  );
}

function enGeographicZonesSection(): MetadataRoute.Sitemap {
  const MACRO_SLUGS = [
    "cote-atlantique", "arc-mediterraneen", "arc-alpin",
    "sud-ouest-gascon", "vallee-du-rhone", "ile-de-france-elargie",
  ] as const;
  return MACRO_SLUGS.map((slug) => ({
    url: `${BASE_URL}/geographic-zones/${slug}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));
}

function quitterSection(): MetadataRoute.Sitemap {
  return QUITTER_PAIRS.map((p) => ({
    url: `${BASE_URL}/quitter/${pairToSlug(p)}`,
    lastModified: STATIC_UPDATED,
    changeFrequency: "monthly",
    priority: 0.65,
  }));
}

function coutMenageSection(): MetadataRoute.Sitemap {
  return CITIES_SEED.map((c) => ({
    url: `${BASE_URL}/cout-menage/${c.slug}`,
    lastModified: CITY_DATA_UPDATED,
    changeFrequency: "monthly",
    priority: 0.6,
  }));
}

function badgesSection(): MetadataRoute.Sitemap {
  return [
    {
      url: `${BASE_URL}/badge`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/badge/${c.slug}`,
      lastModified: CITY_DATA_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}

function vacancesSection(): MetadataRoute.Sitemap {
  // Dérivé de lib/vacation-seasons pour la même raison que PROFILE_SLUGS :
  // c'est MONTHS qui pilote les generateStaticParams de /vacances/mois/[mois]
  // et du croisement /vacances/mois/[mois]/[profil].
  const MONTH_SLUGS: readonly string[] = MONTHS;
  // Dérivé de lib/vacation-activities, comme PROFILE_SLUGS l'est de
  // VACATION_PROFILES depuis F61 : c'est ACTIVITIES qui pilote les
  // generateStaticParams des deux routes (FR /vacances/activite/[activite] et
  // EN /vacations/activity/[activity]). La liste recopiée coïncidait encore,
  // mais elle était le dernier endroit du bloc vacances où elle pouvait dériver.
  const ACTIVITY_SLUGS: readonly string[] = ACTIVITIES;
  const PROFILE_SLUGS = VACATION_PROFILES;
  const REGION_SLUGS = [
    "auvergne-rhone-alpes", "bourgogne-franche-comte", "bretagne",
    "centre-val-de-loire", "corse", "grand-est", "hauts-de-france",
    "ile-de-france", "normandie", "nouvelle-aquitaine", "occitanie",
    "pays-de-la-loire", "provence-alpes-cote-d-azur",
    "la-reunion", "martinique", "guadeloupe", "guyane", "mayotte",
  ];
  return [
    {
      url: `${BASE_URL}/vacances`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/vacances/quiz`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...MONTH_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacances/mois/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...ACTIVITY_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacances/activite/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...PROFILE_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacances/profil/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    // Croisement mois × profil (12 × 7) — « où partir en avril en famille
    // monoparentale ». Même liste que le generateStaticParams de la route, donc
    // la couverture sitemap suit toute nouvelle entrée sans recopie.
    ...CROSSINGS.map((c) => ({
      url: `${BASE_URL}/vacances/ou-partir/${c.slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...REGION_SLUGS.map((slug) => ({
      url: `${BASE_URL}/vacances/region/${slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...CITIES_SEED.map((c) => ({
      url: `${BASE_URL}/vacances/${c.slug}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

// Next 16 passes `id` as Promise<string>. See:
// node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-sitemaps.md
export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const entries = chunkEntries(chunkAt(Number(await id)));
  // Les pages gabarit restent en ligne mais hors index : on ne les déclare
  // pas (lib/en-index-policy.ts, lib/fr-index-policy.ts). Le chunk garde son
  // numéro, quitte à être vide.
  const noindex = IS_EN ? isEnNoindexPath : isFrNoindexPath;
  return entries.filter((e) => !noindex(new URL(e.url).pathname));
}

function chunkEntries(chunk: Chunk | null): MetadataRoute.Sitemap {
  switch (chunk) {
    case "static": return staticSection();
    case "guides": return guideSection();
    case "cities": return citySection();
    case "city-sub": return citySubSection();
    case "comparer": return comparerSection();
    case "comparer-regions": return comparerRegionsSection();
    case "comparer-departements": return comparerDepartementsSection();
    case "classements": return classementsSection();
    case "regions": return regionsSection();
    case "departements": return departementsSection();
    case "tags": return tagsSection();
    case "red-flags": return redFlagsSection();
    case "calculator": return calculatorSection();
    case "gentrification": return gentrificationSection();
    case "quitter": return quitterSection();
    case "cout-menage": return coutMenageSection();
    case "vacances": return vacancesSection();
    case "badges": return badgesSection();
    case "en-static": return enStaticSection();
    case "en-cities": return enCitySection();
    case "en-rankings": return enRankingsSection();
    case "en-regions": return enRegionsSection();
    case "en-departments": return enDepartmentsSection();
    case "en-city-sub": return enCitySubSection();
    case "en-compare": return enCompareSection();
    case "en-compare-regions": return enCompareRegionsSection();
    case "en-compare-departments": return enCompareDepartmentsSection();
    case "en-guides": return enGuidesSection();
    case "en-for-who": return enForWhoSection();
    case "en-red-flags": return enRedFlagsSection();
    case "en-vacations": return enVacationsSection();
    case "en-quiz": return enQuizSection();
    case "en-calculators": return enCalculatorsSection();
    case "en-quality-of-life": return enQualityOfLifeSection();
    case "en-moving-from": return enMovingFromSection();
    case "en-gentrification": return enGentrificationSection();
    case "en-thematic-macro": return enThematicMacroRegionSection();
    case "en-geographic-zones": return enGeographicZonesSection();
    case "en-tags": return enTagsSection();
    default: return [];
  }
}
