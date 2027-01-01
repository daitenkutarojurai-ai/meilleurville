// Per-city photography sourced from Wikidata (P18) → Wikimedia Commons, then
// downloaded and re-encoded to webp at build time by scripts/commune-images.mjs.
// Nothing is hotlinked: `src` always points at our own /photos/villes/ assets,
// whose filenames carry a content hash (so they can be cached immutably).
//
// Every photo here is under a free licence, but most are CC BY-SA — attribution
// is a licence condition, not a courtesy. Any surface that renders a photo MUST
// render its credit too (components/CityPhoto ties the two together).
import RAW from "@/data/city-images.json";

export interface PhotoVariant {
  src: string;
  width: number;
  height: number;
}

export interface CityPhoto {
  insee: string;
  qid: string;
  /** Commons filename, e.g. `Annecy-palais2.jpg` — the change key on re-crawl. */
  file: string;
  author: string | null;
  authorUrl: string | null;
  license: string;
  licenseUrl: string | null;
  commonsUrl: string;
  /** Dominant colour, used as the background while the image decodes. */
  color: string;
  hero: PhotoVariant;
  card: PhotoVariant;
  /**
   * 1200 px de large, JPEG, pour les cartes de partage (`og:image`) : Google Discover et
   * Google News demandent au moins 1200 px. Absent quand la source Commons est plus petite
   * (jamais agrandie) : la page garde alors sa carte générée.
   */
  wide?: PhotoVariant;
}

const PHOTOS = RAW as unknown as Record<string, CityPhoto>;

export function cityPhoto(slug: string): CityPhoto | null {
  return PHOTOS[slug] ?? null;
}

export const PHOTO_COUNT = Object.keys(PHOTOS).length;

export function photoAlt(cityName: string, locale: "fr" | "en" = "fr"): string {
  return locale === "en" ? `View of ${cityName}, France` : `Vue de ${cityName}`;
}

/** Cities whose photo has the 1200 px sharing variant. */
export const WIDE_PHOTO_COUNT = Object.values(PHOTOS).filter((p) => p.wide).length;

/**
 * Whether a city photo may be used as `og:image`. ON since 2027-01-01 (owner's decision, HQ-150).
 * The photos are CC BY / BY-SA files from Wikimedia Commons, and a sharing card on a social
 * network shows the image without its credit: the credit travels in `og:image:alt`, and the card
 * links to the page that prints it in full (author, licence, Commons link). If an author ever
 * objects, set this to false: every page about one city then shares its generated card again.
 */
export const SHARE_CITY_PHOTOS: boolean = true;

/**
 * `og:image` of a page about one city: its photo in 1200 px, or null when there is none
 * that wide or when `SHARE_CITY_PHOTOS` is off (the caller then falls back on a generated card).
 *
 * A sharing card shows the image without the page around it, so the credit the licence asks
 * for travels in the only text tied to the image, its `alt`, and the card links to the page
 * that prints the full credit (author, licence, Commons link) under the photo.
 */
export function cityShareImage(
  slug: string,
  cityName: string,
  locale: "fr" | "en" = "fr",
): { url: string; width: number; height: number; alt: string; type: string } | null {
  const photo = cityPhoto(slug);
  if (!SHARE_CITY_PHOTOS || !photo?.wide) return null;
  const author = (photo.author ?? (locale === "en" ? "unknown author" : "auteur inconnu")).slice(0, 80);
  return {
    url: photo.wide.src,
    width: photo.wide.width,
    height: photo.wide.height,
    alt: `${photoAlt(cityName, locale)}. Photo : ${author}, ${photo.license}, Wikimedia Commons`,
    type: "image/jpeg",
  };
}

/**
 * `og:image` of a city sub-page (climat, quartiers, logement…): the city photo in 1200 px,
 * otherwise the city's generated card, which exists for every city
 * (`app/villes/[slug]/opengraph-image.tsx`). Never one generated image per sub-page.
 */
export function cityPageShareImage(
  slug: string,
  cityName: string,
): { url: string; width: number; height: number; alt: string; type: string } {
  return (
    cityShareImage(slug, cityName) ?? {
      url: `/villes/${slug}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: `${cityName}, MaVilleIdéale`,
      type: "image/png",
    }
  );
}

/** Absolute URL — required by image sitemaps and JSON-LD ImageObject. */
export function absolutePhotoUrl(src: string, origin: string): string {
  return `${origin}${src}`;
}

/**
 * Hero photo for a guide that is *about* one city — `10-choses-a-faire-a-lyon`,
 * `acheter-a-lyon-...`, `things-to-do-in-lyon-2026`. The city slug must appear
 * in the guide slug, not merely in relatedCities: a ranking guide lists a dozen
 * cities it is not about, and illustrating it with the first one would be a lie.
 */
export function guideCityPhoto(
  guideSlug: string,
  relatedCities: string[],
): { slug: string; photo: CityPhoto } | null {
  for (const slug of relatedCities) {
    if (guideSlug.includes(`-${slug}-`) || guideSlug.endsWith(`-${slug}`) || guideCityElision(guideSlug, slug)) {
      const photo = cityPhoto(slug);
      if (photo) return { slug, photo };
    }
  }
  return null;
}

/**
 * French contracts `à` + article, so a handful of tourism guides drop the city
 * slug's own article: `le-tampon` → `10-choses-a-faire-au-tampon-2026`,
 * `les-abymes` → `…-aux-abymes-2026`. Matching only the bare stem would risk a
 * false positive on another city, so the contracted article has to be there too.
 *
 * The mirror case exists too, and it cost `clermont-herault` its guide card and
 * its hero photo from 2026-08 to 2026-09: the **seed** drops an elided article
 * that the **guide** keeps (`Clermont-l'Hérault` → seed `clermont-herault`,
 * guide `…-a-clermont-l-herault-2026`). Hence `citySlugElisions`.
 */
function guideCityElision(guideSlug: string, citySlug: string): boolean {
  const bare = citySlug.replace(/^(le|la|les)-/, "");
  if (bare !== citySlug && (guideSlug.includes(`-au-${bare}-`) || guideSlug.includes(`-aux-${bare}-`))) {
    return true;
  }
  return citySlugElisions(citySlug).some((v) => guideSlug.includes(`-${v}-`) || guideSlug.endsWith(`-${v}`));
}

/**
 * Spellings of a city slug that a guide slug may use when the seed dropped an
 * elided article the name actually carries: `clermont-herault` →
 * `clermont-l-herault`. The article is only inserted at an **internal hyphen
 * boundary** and every other segment must match exactly, so two different
 * cities can never be collapsed into one another — the loose-stem matching the
 * comment above forbids is still forbidden.
 */
export function citySlugElisions(citySlug: string): string[] {
  const parts = citySlug.split("-");
  const out: string[] = [];
  for (let i = 1; i < parts.length; i++) {
    for (const article of ["l", "d"]) {
      out.push([...parts.slice(0, i), article, ...parts.slice(i)].join("-"));
    }
  }
  return out;
}
