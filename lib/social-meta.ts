// Balises de partage d'une page (HQ-150) : `openGraph` et `twitter` écrits ensemble, avec le
// titre, la description, l'adresse canonique et l'image de la page elle-même.
//
// Pourquoi un assistant : dans Next, un `openGraph` ou un `twitter` de page REMPLACE en bloc
// celui du layout. Une page qui n'écrivait que `openGraph: { title, description }` perdait
// donc `og:type`, `og:site_name`, `og:locale` et `og:url`, et une page qui écrivait
// `twitter: { card }` perdait `twitter:site`. Ici tout est posé d'un coup.
//
// L'image est obligatoire, sous l'une de ses deux formes : un oubli donnerait une carte sans
// image, et le garde `og:image` de `npm run integrity` ne lit que les blocs écrits à la main.
import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

const IS_EN = process.env.NEXT_PUBLIC_DEFAULT_LOCALE === "en";

export const TWITTER_SITE = IS_EN ? "@bestcitiesinfr" : "@meilleurville";
export const OG_LOCALE = IS_EN ? "en_US" : "fr_FR";

export type ShareImage =
  | string
  | { url: string; width?: number; height?: number; alt?: string; type?: string };

/** Image générée par un `opengraph-image.tsx` : 1200 × 630, PNG. */
export function cardImage(path: string, alt: string): ShareImage {
  return { url: path, width: 1200, height: 630, alt, type: "image/png" };
}

type ImageChoice =
  /** L'image de la carte : une photo, ou le chemin d'un `opengraph-image`. */
  | { image: ShareImage; imageFile?: never }
  /** La route a son propre `opengraph-image.tsx` : Next le pose seul, avec sa taille et son empreinte. */
  | { imageFile: true; image?: never };

export type SocialMetaInput = ImageChoice & {
  /** 60 caractères au plus. */
  title: string;
  /** 160 caractères au plus. */
  description: string;
  /** Chemin canonique de la page, par exemple `/classements/securite`. */
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

export function socialMeta(input: SocialMetaInput): Pick<Metadata, "openGraph" | "twitter"> {
  const { title, description, path, type = "website" } = input;
  // Sans la clé `images`, Next prend le fichier `opengraph-image` de la route. Avec la clé,
  // même vide, il ne le prend plus : elle n'est donc écrite que lorsqu'il y a une image.
  const images = input.image ? { images: [input.image] } : {};
  const base = { siteName: BRAND, locale: OG_LOCALE, url: path, title, description, ...images };
  return {
    openGraph:
      type === "article"
        ? { ...base, type: "article", publishedTime: input.publishedTime, modifiedTime: input.modifiedTime }
        : { ...base, type: "website" },
    // Pas d'`images` ici : Next recopie celles d'`openGraph` (fichier de la route compris).
    twitter: { card: "summary_large_image", site: TWITTER_SITE, title, description },
  };
}
