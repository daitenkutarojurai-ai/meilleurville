import AGENDA_UNTIL_RAW from "@/data/city-agenda-index.json";

/**
 * Ce que mavilleideale.fr demande à Google d'indexer (2026-11-04).
 *
 * **Un seul import**, un JSON de quelques Ko (voir `isAgendaIndexable`), comme `lib/en-index-policy.ts` dont c'est le pendant : lu par
 * le Worker (`worker/index.ts`, en-tête `X-Robots-Tag`), par `app/sitemap.ts`
 * (les URL exclues n'y sont plus déclarées) et par `scripts/check-sitemap.mjs`.
 *
 * Pourquoi. Le 2026-10-31, le domaine EN a été sorti de son effondrement en
 * retirant de l'index ses pages gabarit ; le FR avait été laissé de côté
 * (« il a ses liens et son historique »). Audit du 2026-11-04, audience jugée
 * très faible par le propriétaire : le FR déclarait 32 654 URL pour ≈ 7
 * domaines référents, dont 23 720 sous-pages ville sur 40 gabarits. Mesure :
 * texte visible de `<main>`, chiffres et noms de ville masqués, Jaccard sur
 * des 5-grammes de mots, deux paires (Bayonne/Montauban, Rennes/Dijon). Les
 * familles ci-dessous dépassent 0,75 en moyenne — `securite`,
 * `services-publics`, `demographie` valent 1,00 sur les deux paires : la même
 * page, seuls les nombres changent.
 *
 * Exception volontaire : `/villes/<slug>/air` (0,86) reste indexée, c'est la
 * seule famille gabarit dont la Search Console a montré une traction réelle
 * (7 705 impressions, position ~9,5 — commentaire de son generateMetadata).
 * Restent aussi indexées les familles plus distinctes (climat, quartiers,
 * a-faire, logement, transports, écoles, profils, parcs, biodiversité, sport,
 * tension locative…), les fiches ville, guides, classements, régions,
 * départements, paires de comparaison et hubs.
 *
 * Rouvertes le 2026-11-23 (`docs/seo/strategie-audience.md`) : `bruit` (CTR 5,9 %,
 * position 6,6 sur l’export Search Console 2026-08-22 → 11-21) et `cout-de-la-vie`
 * (CTR 3,6 %), les deux au-dessus de la moyenne du site (1,29 %). Test : relire
 * leurs impressions sur l’export suivant ; les remettre ici si elles retombent.
 *
 * Rouverte le 2026-11-24 : `presidentielle-2027` (CTR 3,34 %, position 10,6 sur 2 486
 * impressions, même export). La page porte désormais du contenu propre à la ville
 * (`lib/presidential-local.ts`) : second tour 2022 par commune, écarts au national candidat
 * par candidat, rang dans le département et la région, voisines qui ont voté autrement.
 * Similarité mesurée (même méthode) : 0,87 / 0,88 → 0,76 / 0,76. Même test que ci-dessus.
 *
 * Rouverte ville par ville le 2026-12-29 (F71) : `agenda`, seulement là où la page montre
 * au moins 5 événements réels à venir (`isAgendaIndexable`). Demande : « actualités lyon »,
 * 463 impressions en position 5,5 à 4,1 % de CTR sur l’export Search Console, sans page en face.
 * Ailleurs la page n’a que son calendrier indicatif, le même partout : elle reste hors index.
 *
 * Les pages restent en ligne et liées (`noindex, follow`). Rouvrir une
 * famille = retirer son nom ici, rien d'autre. Ne pas en ajouter une sans la
 * mesurer de la même façon.
 */
const FR_NOINDEX_CITY_SUBPAGES = [
  "securite",
  "sante",
  "emploi",
  "eau",
  "synthese",
  "vibe",
  "mentalite-locale",
  "saisons",
  "climat-2040",
  "empreinte",
  "risques",
  "velo",
  "demographie",
  "services-publics",
  "commerces",
  "statistiques",
  "agenda",
] as const;

const FR_NOINDEX_PATTERNS: readonly RegExp[] = [
  new RegExp(`^/villes/[^/]+/(${FR_NOINDEX_CITY_SUBPAGES.join("|")})$`),
  // Synthèse d'une paire : redit /comparer/<paire> (0,90).
  /^\/comparer\/[^/]+\/synthese$/,
  // Une page par ville, même gabarit à 0,80-0,90.
  /^\/(gentrification|cout-menage|calculateur-cout-reel)\/[^/]+$/,
  // Widgets d'intégration, pas des pages d'atterrissage (0,87).
  /^\/badge\/[^/]+$/,
];

/**
 * Villes dont l'agenda porte assez d'événements réels, avec le dernier jour où
 * c'est encore vrai (`{ "lyon": "2027-02-12" }`). Écrit par
 * `scripts/city-agenda.mjs` en même temps que `data/city-agenda.json`, que le
 * Worker ne doit jamais importer (≈ 500 Ko). L'échéance fait le reste : si la
 * collecte s'arrête, chaque page ressort de l'index le jour où elle se vide,
 * sans déploiement.
 */
const AGENDA_UNTIL = AGENDA_UNTIL_RAW as Record<string, string>;

/** L'agenda de cette ville montre au moins 5 événements réels à venir. Lu par
 *  la page (titre, h1) comme par les trois lecteurs de ce fichier : ils ne
 *  peuvent pas dire deux choses différentes. */
export function isAgendaIndexable(slug: string, now: Date = new Date()): boolean {
  const until = AGENDA_UNTIL[slug];
  return until !== undefined && now.toISOString().slice(0, 10) <= until;
}

/**
 * Classement égalité femmes-hommes : la page existe avant sa sortie, hors index et sans lien,
 * pour être relue (promesse faite à une lectrice le 2026-12-31, ticket HQ-155). À cette date elle
 * devient indexable, entre dans le sitemap, le hub des classements la lie et son article sort.
 */
export const EQUALITY_RELEASE_AT = "2027-03-04T12:30:00+01:00";
export const EQUALITY_PATH = "/classements/egalite-femmes-hommes";
export function isEqualityReleased(now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(EQUALITY_RELEASE_AT);
}

const AGENDA_PATH = /^\/villes\/([^/]+)\/agenda$/;

/** `true` si ce chemin FR (sans origine) ne doit pas être indexé. */
export function isFrNoindexPath(pathname: string): boolean {
  let p = pathname.replace(/\/+$/, "") || "/";
  try {
    p = decodeURIComponent(p);
  } catch {
    // chemin mal encodé : on le teste tel quel
  }
  const agendaSlug = AGENDA_PATH.exec(p)?.[1];
  if (agendaSlug && isAgendaIndexable(agendaSlug)) return false;
  if (p === EQUALITY_PATH && !isEqualityReleased()) return true;
  return FR_NOINDEX_PATTERNS.some((re) => re.test(p));
}
