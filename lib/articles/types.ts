/**
 * Articles datés de la rubrique /actualites (F71, tranche « articles avec leur URL », 2026-12-31).
 *
 * Un article est une étude ou un débat écrit à partir des données du site. Ses chiffres ne sont
 * jamais tapés à la main : chaque fichier de `lib/articles/` les calcule depuis les modules
 * (`CITIES_SEED` rendu, loyers, DVF, distances), si bien qu'un relevé qui bouge corrige le texte
 * au déploiement suivant au lieu de le rendre faux.
 *
 * Ce que la rubrique ne fait pas : reprendre ou réécrire la presse, commenter une personne,
 * pronostiquer une élection (garde-fous F71, ROADMAP.md).
 */

import type { CITIES_SEED } from "@/data/cities-seed";

/** Une ville telle que le seed rendu la donne (notes calibrées), le type que lisent les articles. */
export type SeedCity = (typeof CITIES_SEED)[number];

export type Cell = string | { text: string; href: string };

export type ArticleBlock =
  | { type: "h2"; id: string; text: string }
  /** `**gras**` accepté ; les noms de villes sont liés à leur fiche au rendu. */
  | { type: "p"; text: string }
  | { type: "stats"; items: { value: string; label: string }[] }
  | { type: "table"; caption: string; head: string[]; rows: Cell[][]; right?: number[]; note?: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; title: string; text: string };

export type ArticleKind = "etude" | "debat" | "classement";

export const KIND_LABEL: Record<ArticleKind, string> = {
  etude: "Étude",
  debat: "Débat",
  classement: "Classement",
};

export interface Article {
  slug: string;
  kind: ArticleKind;
  emoji: string;
  /** Mise en ligne, ISO avec fuseau (heure de Paris). Avant cette heure l'article n'existe nulle
   *  part : ni page, ni liste, ni sitemap, ni flux. */
  publishedAt: string;
  /** À poser seulement quand le texte ou la méthode change, pas quand un chiffre se recalcule. */
  updatedAt?: string;
  /** Titre affiché (h1) et titre des données structurées. */
  title: string;
  /** Balise title, 60 caractères au plus. */
  metaTitle: string;
  /** Meta description, 160 caractères au plus. */
  description: string;
  /** Le chiffre de la carte de partage et des listes. */
  figure: { value: string; label: string };
  /** Chapeau : la réponse en deux ou trois phrases. */
  lead: string;
  blocks: ArticleBlock[];
  /** La question posée au lecteur au-dessus des commentaires. */
  question: string;
  method: string[];
  sources: { label: string; href: string }[];
  related: { label: string; href: string }[];
}
