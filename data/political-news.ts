// Actualité politique nationale et locale — fil de /presidentielle-2027,
// /orientation-politique et des pages /villes/[slug]/presidentielle-2027.
// Petit fichier, sûr côté client (aucun import).
//
// Tenu à jour par la routine `meilleurville-actu-politique` (2026-10-17) et
// par les signalements du formulaire de contact (sujet « Actu politique »).
// Règles, à ne pas assouplir :
//  - un fait par entrée, DATÉ (date de l'événement, pas de la mise en ligne) et
//    SOURCÉ (`sourceUrl` lisible, pas un chemin du dépôt) ;
//  - on résume avec nos mots, on ne recopie pas un article (droit voisin) ;
//  - aucun pronostic, aucun qualificatif partisan ; les chiffres sont ceux
//    publiés par la source, jamais arrondis à notre convenance ;
//  - `cities` ne porte que des slugs de `CITIES_SEED` (garde `politique` dans
//    `npm run integrity`) et seulement quand le fait concerne la commune ;
//  - `id` est stable (ancre `#<id>`), ne jamais renommer une entrée publiée ;
//  - ordre libre : les surfaces trient par date décroissante.

export type PoliticalNewsKind =
  | "sondage"
  | "candidature"
  | "calendrier"
  | "justice"
  | "budget"
  | "municipal"
  | "parlement";

export interface PoliticalNews {
  id: string;
  date: string; // YYYY-MM-DD
  kind: PoliticalNewsKind;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  /** Slugs de villes concernées (actualité locale). Vide = national. */
  cities?: string[];
}

export const POLITICAL_NEWS_KIND_LABEL: Record<PoliticalNewsKind, string> = {
  sondage: "Sondage",
  candidature: "Candidature",
  calendrier: "Calendrier",
  justice: "Justice",
  budget: "Budget",
  municipal: "Municipal",
  parlement: "Parlement",
};

export const POLITICAL_NEWS_AS_OF = "2026-12-23";

export const POLITICAL_NEWS: PoliticalNews[] = [
  {
    id: "dates-presidentielle-avancees-2026-12-23",
    date: "2026-12-23",
    kind: "calendrier",
    title: "La présidentielle avancée d'une semaine : 11 et 25 avril 2027",
    summary:
      "La présidence de la République a annoncé le 23 décembre 2026 de nouvelles dates, après consultation des forces politiques : premier tour le dimanche 11 avril 2027, second tour le dimanche 25 avril. Elles remplacent le 18 avril et le 2 mai. Le décret de convocation des électeurs est attendu fin janvier. La limite d'inscription sur les listes électorales passe au 5 mars.",
    source: "info.gouv.fr",
    sourceUrl: "https://www.info.gouv.fr/actualite/presidentielle-2027-les-dates-officielles",
  },
  {
    id: "riner-candidat-2026-11-09",
    date: "2026-11-09",
    kind: "candidature",
    title: "Teddy Riner annonce sa candidature à l'élection présidentielle de 2027",
    summary:
      "Le judoka Teddy Riner a déclaré sa candidature le 9 novembre 2026, dans une vidéo publiée sur ses réseaux sociaux et un entretien au Parisien. Il se présente comme « ni de droite ni de gauche ». Comme tout candidat, il doit réunir 500 parrainages d'élus, à transmettre au Conseil constitutionnel avant la date limite fixée pour le premier tour.",
    source: "LCP – Assemblée nationale",
    sourceUrl:
      "https://lcp.fr/actualites/le-judoka-teddy-riner-annonce-sa-candidature-a-l-election-presidentielle-de-2027-444920",
  },
  {
    id: "budget-2027-rejet-premiere-partie-2026-11-04",
    date: "2026-11-04",
    kind: "budget",
    title: "Budget 2027 : l'Assemblée rejette la première partie du projet de loi de finances",
    summary:
      "Le 4 novembre au soir, les députés ont rejeté la partie recettes du projet de loi de finances 2027 par 458 voix contre, aucune pour et deux abstentions. La seconde partie n'est donc pas examinée à l'Assemblée et le texte initial du gouvernement part au Sénat, qui doit l'examiner à partir du 20 novembre.",
    source: "LCP – Assemblée nationale / Maire-info",
    sourceUrl:
      "https://lcp.fr/actualites/budget-2027-l-assemblee-rejette-a-l-unanimite-la-partie-recettes-le-projet-de-loi-de",
  },
  {
    id: "ifop-lci-fin-octobre-2026-10-29",
    date: "2026-10-29",
    kind: "sondage",
    title: "Ifop pour LCI : Marine Le Pen entre 35 et 37 % selon les hypothèses",
    summary:
      "Enquête réalisée du 27 au 29 octobre : dans toutes les configurations de premier tour testées, Marine Le Pen recueille entre 35 % et 37 % des intentions de vote, en tête de chaque hypothèse.",
    source: "Prudencia",
    sourceUrl: "https://www.prudencia.media/articles/sondage_ifop__le_pen_et_melenchon_en_tete_80bba6ee",
  },
  {
    id: "opinionway-glucksmann-progresse-2026-10",
    date: "2026-10-14",
    kind: "sondage",
    title: "OpinionWay : Glucksmann progresse après la primaire, Le Pen toujours en tête",
    summary:
      "Enquête des 13 et 14 octobre : Marine Le Pen 35 %, Jean-Luc Mélenchon 15 %, Raphaël Glucksmann 13 % (jusqu'à 15 % selon l'hypothèse testée), Édouard Philippe 12 %. Premier sondage publié après sa victoire à la primaire.",
    source: "Euronews",
    sourceUrl:
      "https://fr.euronews.com/2026/10/16/presidentielle-2027-raphael-glucksmann-progresse-dans-les-sondages-apres-sa-victoire-a-la-",
  },
  {
    id: "primaire-gauche-glucksmann-2026-10-11",
    date: "2026-10-11",
    kind: "candidature",
    title: "Raphaël Glucksmann remporte la primaire de la gauche sociale-démocrate dès le 1er tour",
    summary:
      "66,17 % des voix, devant Olivier Faure (14,46 %), Ségolène Royal (7,62 %), Emmanuel Maurel (5,92 %) et Jérôme Guedj (5,83 %). 120 787 votants. Il portera la candidature du PS, de Place publique et de la GRS.",
    source: "Public Sénat",
    sourceUrl:
      "https://www.publicsenat.fr/actualites/politique/primaire-de-la-gauche-raphael-glucksmann-plie-le-match-et-remporte-le-scrutin-des-le-premier-tour-avec-66",
  },
  {
    id: "budget-2027-motion-rejet-ps-2026-10-13",
    date: "2026-10-13",
    kind: "budget",
    title: "Budget 2027 : la motion de rejet préalable du groupe socialiste n'est pas adoptée",
    summary:
      "L'Assemblée nationale a repoussé le 13 octobre, par 236 voix contre 149, la motion de rejet préalable déposée par les socialistes contre le projet de loi de finances 2027. Les groupes de gauche ont voté pour ; le bloc central, la Droite républicaine, LIOT, le groupe Ciotti et le RN ont voté contre. L'examen de la partie recettes a commencé le soir même.",
    source: "LCP – Assemblée nationale",
    sourceUrl:
      "https://lcp.fr/actualites/la-motion-de-rejet-des-socialistes-n-ayant-pas-ete-adoptee-l-examen-du-budget-2027-aura",
  },
  {
    id: "budget-2027-presente-2026-10-01",
    date: "2026-10-01",
    kind: "budget",
    title: "Budget 2027 : 5 % de déficit visé, 5,4 milliards d'effort demandés aux collectivités",
    summary:
      "Le gouvernement Lecornu vise un déficit public de 5 % en 2027 (après 5,4 %) et une dette à 121,7 % du PIB. Les pensions au-dessus de 1 260 € ne seraient plus indexées intégralement sur l'inflation. Les collectivités locales sont mises à contribution à hauteur de 5,4 milliards d'euros.",
    source: "France 24",
    sourceUrl:
      "https://www.france24.com/fr/france/20261001-budget-2027-le-gouvernement-d%C3%A9voile-son-projet-sous-la-pression-des-march%C3%A9s",
  },
  {
    id: "le-pen-appel-eligible-2026-07-07",
    date: "2026-07-07",
    kind: "justice",
    title: "Procès des assistants du RN : Marine Le Pen condamnée en appel mais éligible en 2027",
    summary:
      "La cour d'appel de Paris ramène l'inéligibilité à 45 mois dont 30 avec sursis : la part ferme (15 mois) étant déjà purgée, elle peut se présenter. Elle se déclare candidate et annonce un pourvoi en cassation.",
    source: "Toute l'Europe",
    sourceUrl:
      "https://www.touteleurope.eu/vie-politique-des-etats-membres/proces-des-assistants-du-rn-marine-le-pen-condamnee-en-appel-mais-eligible-a-l-election-presidentielle-2027/",
  },
  {
    id: "dates-presidentielle-fixees-2026-07",
    date: "2026-07-01",
    kind: "calendrier",
    title: "Premières dates annoncées pour la présidentielle : 18 avril et 2 mai 2027 (modifiées depuis)",
    summary:
      "Dates remplacées le 23 décembre 2026 par le 11 et le 25 avril. Annonce de juillet : premier tour le dimanche 18 avril 2027, second tour le dimanche 2 mai. En Guadeloupe, Martinique, Guyane, à Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin et en Polynésie française, on vote la veille (17 avril et 1er mai).",
    source: "Service-public.fr",
    sourceUrl: "https://www.service-public.gouv.fr/particuliers/actualites/A15053?lang=fr",
  },
  {
    id: "retailleau-candidat-lr-2026-04-19",
    date: "2026-04-19",
    kind: "candidature",
    title: "Bruno Retailleau désigné candidat des Républicains par les adhérents",
    summary:
      "Consultation en ligne : 73,8 % des votants approuvent la candidature du président du parti, sans primaire. Participation de 60 % (environ 46 000 votants sur 76 000 adhérents appelés).",
    source: "Public Sénat",
    sourceUrl:
      "https://www.publicsenat.fr/actualites/politique/presidentielle-bruno-retailleau-designe-candidat-par-les-adherents-lr",
  },
];

/** Échéances électorales. `rule` explique une date dérivée d'un texte. */
export interface ElectionDate {
  date: string; // YYYY-MM-DD
  label: string;
  detail: string;
  rule?: string;
}

export const ELECTION_CALENDAR: ElectionDate[] = [
  {
    date: "2027-03-05",
    label: "Fin des inscriptions sur les listes électorales",
    detail: "Dernier jour pour s'inscrire (ou signaler un déménagement) et voter au 1er tour, en ligne, en mairie ou par courrier (reçu ce jour-là).",
    rule: "6e vendredi avant le scrutin, même date en ligne et en mairie (source : service-public.gouv.fr).",
  },
  {
    date: "2027-04-11",
    label: "1er tour de la présidentielle",
    detail: "Dimanche 11 avril 2027 (samedi 10 avril aux Antilles, en Guyane, à Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin et en Polynésie).",
  },
  {
    date: "2027-04-25",
    label: "2nd tour de la présidentielle",
    detail: "Dimanche 25 avril 2027 (samedi 24 avril dans les mêmes territoires).",
  },
];

export const FIRST_ROUND_DATE = "2027-04-11";
