import type { CityPhoto } from "@/lib/city-images";

// L'origine se déduit de la locale du build, comme dans `app/layout.tsx`,
// `app/sitemap.ts`, `app/robots.ts` et les deux flux RSS. Ce module était le
// **seul** à retomber en dur sur le domaine FR : `npm run build:en` ne diffère
// de `npm run build` que par `NEXT_PUBLIC_DEFAULT_LOCALE`, donc une valeur
// unique de `NEXT_PUBLIC_BASE_URL` ne peut pas être juste pour les deux
// exports. Conséquence, jusqu'au 2026-09-05 : chaque `BreadcrumbList` des
// pages EN annonçait `https://www.mavilleideale.fr/cities/...`, une URL qui
// n'existe pas sur le domaine FR — des données structurées inter-domaines
// pointant sur des 404, sur 91 fichiers de `app/[locale]/`. Le canonical, lui,
// était juste (il passe par `ORIGIN_BY_LOCALE` de `lib/i18n.ts`), ce qui est
// exactement pourquoi le garde-fou de déploiement `check-deploy-locale.mjs`
// ne pouvait pas le voir. Ne pas re-figer ce repli sur un domaine.
const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as
  | "fr"
  | "en";
const FR_URL = process.env.NEXT_PUBLIC_BASE_URL_FR ?? "https://www.mavilleideale.fr";
const EN_URL = process.env.NEXT_PUBLIC_BASE_URL_EN ?? "https://bestcitiesinfrance.com";

export const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? (DEFAULT_LOCALE === "en" ? EN_URL : FR_URL);

/** Chemin → URL absolue ; une URL déjà absolue est rendue telle quelle. */
function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl}`;
}

// `path` peut être déjà absolu : 12 gabarits EN (`/vacations/*`, `/safety`,
// `/employment`…) passent `${EN_BASE}/…`, et le préfixe systématique publiait
// `https://bestcitiesinfrance.comhttps://bestcitiesinfrance.com/safety`,
// une URL invalide dans chaque fil d'Ariane (trouvé le 2026-12-22).
export function breadcrumbJsonLd(
  parts: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: parts.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      item: absoluteUrl(p.path),
    })),
  };
}

export function jsonLdScript(obj: unknown) {
  return {
    // <-escape so a "</script>" inside any data string can't break out
    // of the inline script block.
    __html: JSON.stringify(obj).replace(/</g, "\\u003c"),
  };
}

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

/**
 * Photo de ville en `ImageObject`, crédit compris. L'attribution est une
 * condition des licences CC : une photo ne sort jamais en données structurées
 * sous forme d'URL nue. Les mêmes champs (license, acquireLicensePage,
 * creditText) la rendent éligible au badge « Sous licence » de Google Images.
 */
export function cityPhotoJsonLd(photo: CityPhoto, caption: string, origin: string) {
  // La variante 1200 px quand elle existe : Google demande cette largeur pour afficher une
  // grande image (Discover, résultats d'articles). Sinon la photo de tête, en 1024 px.
  const variant = photo.wide ?? photo.hero;
  const src = `${origin}${variant.src}`;
  return {
    "@type": "ImageObject",
    contentUrl: src,
    url: src,
    width: variant.width,
    height: variant.height,
    caption,
    creditText: `${photo.author ?? "Wikimedia Commons"} / ${photo.license}`,
    copyrightNotice: photo.author ?? undefined,
    creator: photo.author ? { "@type": "Person", name: photo.author } : undefined,
    license: photo.licenseUrl ?? undefined,
    acquireLicensePage: photo.commonsUrl,
  };
}

/**
 * `dateModified` d'un article, ou `undefined` quand la donnée se contredit.
 * 236 guides FR portent un `updatedAt` antérieur à leur `publishedAt` :
 * mieux vaut ne rien déclarer qu'une modification d'avant la publication.
 */
export function articleModifiedDate(publishedAt: string, updatedAt: string): string | undefined {
  return new Date(updatedAt) < new Date(publishedAt) ? undefined : updatedAt;
}
