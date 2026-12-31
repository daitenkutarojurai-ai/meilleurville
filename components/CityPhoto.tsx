import { preload } from "react-dom";
import type { CityPhoto as Photo } from "@/lib/city-images";
import { ExternalAnchor } from "@/components/ExternalAnchor";

// Type-only import above: pulling a *value* out of lib/city-images would drag
// data/city-images.json (540 records) into the client bundle of every page that
// renders a photo. The alt text is trivial enough to keep local.
const photoAlt = (city: string, locale: "fr" | "en") =>
  locale === "en" ? `View of ${city}, France` : `Vue de ${city}`;

/**
 * `srcset` of a photo: the 480 px and 1024 px files, when both are the same crop. A source
 * narrower than 1024 px gives a « hero » of another shape than the card (486 × 640 next to
 * 480 × 300), and a browser must not change the framing when it changes the size: those
 * photos keep their single `src`. The 1200 px file is for sharing cards only and is left out
 * on purpose: a phone at 3 dots per pixel would otherwise download it instead of the 1024 one.
 */
function photoSrcSet(photo: Photo): string | undefined {
  const { hero, card } = photo;
  const sameCrop = Math.abs(hero.width / hero.height - card.width / card.height) < 0.02;
  if (!sameCrop || hero.width <= card.width) return undefined;
  return `${card.src} ${card.width}w, ${hero.src} ${hero.width}w`;
}

// The hero spans the city page's `max-w-7xl` column, the band a sub-page's `max-w-5xl` one;
// both have 16 px gutters on a phone.
const HERO_SIZES = "(min-width: 1280px) 1232px, calc(100vw - 2rem)";
const BAND_SIZES = "(min-width: 1024px) 976px, calc(100vw - 2rem)";

// Attribution is a licence condition on every CC BY / BY-SA file, so the credit
// is not optional chrome — it ships with the pixels. `linked` is false inside a
// card, where the whole tile is already an <a> and nesting anchors is invalid.
export function PhotoCredit({
  photo,
  locale = "fr",
  linked = true,
  className = "",
}: {
  photo: Photo;
  locale?: "fr" | "en";
  linked?: boolean;
  className?: string;
}) {
  const author = photo.author ?? (locale === "en" ? "unknown author" : "auteur inconnu");
  const label = locale === "en" ? "Photo" : "Photo";

  if (!linked) {
    return (
      <span className={className}>
        {label} : {author} · {photo.license}
      </span>
    );
  }

  return (
    <span className={className}>
      {label} :{" "}
      {photo.authorUrl ? (
        <ExternalAnchor href={photo.authorUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:text-[var(--text-primary)]">
          {author}
        </ExternalAnchor>
      ) : (
        author
      )}{" "}
      ·{" "}
      {photo.licenseUrl ? (
        <ExternalAnchor href={photo.licenseUrl} target="_blank" rel="noopener nofollow license" className="underline underline-offset-2 hover:text-[var(--text-primary)]">
          {photo.license}
        </ExternalAnchor>
      ) : (
        photo.license
      )}{" "}
      ·{" "}
      <ExternalAnchor href={photo.commonsUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:text-[var(--text-primary)]">
        Wikimedia Commons
      </ExternalAnchor>
    </span>
  );
}

// Where the hero photo shows in the first screen. Measured on the live city page on 2026-12-31:
// the photo starts about 1 190 px down on a desktop (1366 × 768 and 1920 × 1080, so under the
// fold on both) and about 1 850 px down on a phone (390 × 844). It is the largest element of the
// first screen only on a tall desktop window, so only those windows preload it.
const HERO_FIRST_SCREEN = "(min-width: 1024px) and (min-height: 1300px)";

/**
 * City hero band. The image itself is always lazy: on a phone it sits two screens down, and an
 * eager image there took a high-priority download away from what the visitor sees first (React
 * also writes a `<link rel="preload">` for every eager image). `priority` marks the main photo of
 * the page: it is preloaded, with the same `srcset`, only where it shows in the first screen
 * (`HERO_FIRST_SCREEN`). Width/height are baked in so the box is reserved before decode (no CLS),
 * and `color` (the file's dominant colour) fills it in the meantime.
 */
export function CityPhotoHero({
  photo,
  cityName,
  locale = "fr",
  priority = false,
  className = "",
}: {
  photo: Photo;
  cityName: string;
  locale?: "fr" | "en";
  priority?: boolean;
  className?: string;
}) {
  const srcSet = photoSrcSet(photo);
  if (priority) {
    preload(photo.hero.src, {
      as: "image",
      fetchPriority: "high",
      media: HERO_FIRST_SCREEN,
      ...(srcSet ? { imageSrcSet: srcSet, imageSizes: HERO_SIZES } : {}),
    });
  }
  return (
    <figure className={`relative overflow-hidden rounded-2xl border border-[var(--border)] ${className}`}>
      <img
        src={photo.hero.src}
        srcSet={srcSet}
        sizes={srcSet ? HERO_SIZES : undefined}
        width={photo.hero.width}
        height={photo.hero.height}
        alt={photoAlt(cityName, locale)}
        loading="lazy"
        decoding="async"
        style={{ backgroundColor: photo.color }}
        className="w-full h-[220px] sm:h-[320px] lg:h-[380px] object-cover"
      />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-2 pt-8 text-[11px] text-white/70">
        <PhotoCredit photo={photo} locale={locale} />
      </figcaption>
    </figure>
  );
}

/** Photo band for a city sub-page (climat, quartiers, à faire…). Shorter than
 *  the hero and never the LCP candidate. */
export function CityPhotoBand({
  photo,
  cityName,
  locale = "fr",
  className = "",
}: {
  photo: Photo;
  cityName: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  return (
    <figure className={`relative overflow-hidden rounded-2xl border border-[var(--border)] ${className}`}>
      <img
        src={photo.hero.src}
        srcSet={photoSrcSet(photo)}
        sizes={photoSrcSet(photo) ? BAND_SIZES : undefined}
        width={photo.hero.width}
        height={photo.hero.height}
        alt={photoAlt(cityName, locale)}
        loading="lazy"
        decoding="async"
        style={{ backgroundColor: photo.color }}
        className="w-full h-[160px] sm:h-[240px] object-cover"
      />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-2 pt-8 text-[11px] text-white/70">
        <PhotoCredit photo={photo} locale={locale} />
      </figcaption>
    </figure>
  );
}
