// Sondages du 1er tour de la présidentielle 2027 — base de la projection par
// ville (`lib/presidential-2027.ts`). Petit fichier, sûr côté client.
//
// Mise à jour : remplacer `POLLS_2027` par les dernières enquêtes publiées (6 ou
// 7, sans couper une journée en deux), dans l'hypothèse la plus complète de
// chacune ; recopier les scores tels que publiés ; mettre à jour
// `POLLS_2027_AS_OF` et `POLLS_2027_PERIOD`.
// Source de la liste : la page Wikipédia « Liste de sondages sur l'élection
// présidentielle française de 2027 », qui renvoie vers chaque notice d'institut.
// Une enquête peut ne pas sommer à 100 (candidats non listés, hypothèses
// partielles) : chaque sondage est ramené à 100 avant la moyenne.
// Teddy Riner et Natacha Polony (1 à 1,5 %, sans étiquette) ne sont pas repris :
// aucune des cinq familles de 2022 ne leur correspond. Villepin et Lisnard sont
// classés divers droite, comme sur la page Wikipédia.

import type { Bloc, CandidateKey } from "@/lib/political-lean-meta";

export type Candidate2027 =
  | "arthaud" | "melenchon" | "roussel" | "tondelier" | "glucksmann"
  | "attal" | "philippe" | "villepin" | "retailleau" | "lisnard"
  | "dupont-aignan" | "lepen" | "zemmour";

/** Même découpage que les familles 2022 de `lib/political-lean-meta.ts`. */
export const BLOC_2027: Record<Candidate2027, Bloc> = {
  arthaud: "extreme_gauche", melenchon: "gauche", roussel: "gauche", tondelier: "gauche", glucksmann: "gauche",
  attal: "centre", philippe: "centre",
  villepin: "droite", retailleau: "droite", lisnard: "droite", "dupont-aignan": "droite",
  lepen: "extreme_droite", zemmour: "extreme_droite",
};

export const CANDIDATE_2027_NAME: Record<Candidate2027, string> = {
  arthaud: "Arthaud", melenchon: "Mélenchon", roussel: "Roussel", tondelier: "Tondelier",
  glucksmann: "Glucksmann", attal: "Attal", philippe: "Philippe", villepin: "Villepin", retailleau: "Retailleau", lisnard: "Lisnard",
  "dupont-aignan": "Dupont-Aignan", lepen: "Le Pen", zemmour: "Zemmour",
};

export interface Poll2027 {
  institute: string;
  fieldwork: string; // tel que publié
  sample: number;
  scores: Partial<Record<Candidate2027, number>>;
}

export const POLLS_2027_AS_OF = "2026-12-29";
/** Période couverte par la liste, pour les légendes. */
export const POLLS_2027_PERIOD = { fr: "déc. 2026", en: "Dec. 2026" } as const;

export const POLLS_2027: Poll2027[] = [
  { institute: "Harris Interactive", fieldwork: "15-17 déc. 2026", sample: 2059,
    scores: { arthaud: 1, melenchon: 19, roussel: 1, glucksmann: 10, attal: 5, philippe: 6, villepin: 2, retailleau: 3, lisnard: 17, "dupont-aignan": 1, lepen: 31, zemmour: 3 } },
  { institute: "Ifop", fieldwork: "14-16 déc. 2026", sample: 1605,
    scores: { arthaud: 0.5, melenchon: 19, roussel: 2, glucksmann: 11.5, attal: 3, philippe: 6, villepin: 1.5, retailleau: 2.5, lisnard: 17, "dupont-aignan": 1, lepen: 31.5, zemmour: 2.5 } },
  // Arthaud publiée « < 1 »
  { institute: "OpinionWay", fieldwork: "14-15 déc. 2026", sample: 1032,
    scores: { arthaud: 0.5, melenchon: 19, roussel: 1, glucksmann: 12, attal: 2, philippe: 7, villepin: 2, retailleau: 3, lisnard: 18, "dupont-aignan": 1, lepen: 32, zemmour: 2 } },
  { institute: "YouGov", fieldwork: "9-15 déc. 2026", sample: 1045,
    scores: { arthaud: 1, melenchon: 13, roussel: 2, tondelier: 2, glucksmann: 12, attal: 3, philippe: 6, villepin: 2, retailleau: 4, lisnard: 14, "dupont-aignan": 2, lepen: 32, zemmour: 4 } },
  { institute: "Elabe", fieldwork: "10-11 déc. 2026", sample: 1420,
    scores: { arthaud: 1, melenchon: 17, roussel: 1.5, tondelier: 1.5, glucksmann: 11.5, attal: 3, philippe: 6.5, villepin: 2, retailleau: 2.5, lisnard: 14.5, "dupont-aignan": 3, lepen: 30, zemmour: 3 } },
  { institute: "OpinionWay", fieldwork: "8-9 déc. 2026", sample: 945,
    scores: { arthaud: 1, melenchon: 18, roussel: 1, tondelier: 1, glucksmann: 12, attal: 2, philippe: 7, villepin: 1, retailleau: 3, lisnard: 16, "dupont-aignan": 1, lepen: 34, zemmour: 3 } },
  { institute: "Ifop", fieldwork: "7-9 déc. 2026", sample: 1884,
    scores: { arthaud: 0, melenchon: 18, roussel: 2, tondelier: 1.5, glucksmann: 10, attal: 3, philippe: 7, villepin: 1.5, retailleau: 2, lisnard: 17, "dupont-aignan": 1.5, lepen: 31, zemmour: 3 } },
];

/** Résultat national officiel du 1er tour 2022 (Conseil constitutionnel),
 *  regroupé avec les mêmes familles que les résultats communaux. */
export const NATIONAL_2022_BLOCS: Record<Bloc, number> = {
  // Arthaud 0,56 + Poutou 0,77
  extreme_gauche: 1.33,
  // Roussel 2,28 + Mélenchon 21,95 + Hidalgo 1,75 + Jadot 4,63
  gauche: 30.61,
  // Macron
  centre: 27.85,
  // Pécresse 4,78 + Lassalle 3,13 + Dupont-Aignan 2,06 (droite souverainiste, DSV)
  droite: 9.97,
  // Le Pen 23,15 + Zemmour 7,07
  extreme_droite: 30.22,
};

/** Même source, candidat par candidat (% des exprimés, 1er tour du 10 avril 2022). */
export const NATIONAL_2022_CANDS: Record<CandidateKey, number> = {
  arthaud: 0.56,
  poutou: 0.77,
  roussel: 2.28,
  melenchon: 21.95,
  hidalgo: 1.75,
  jadot: 4.63,
  macron: 27.85,
  pecresse: 4.78,
  lassalle: 3.13,
  "dupont-aignan": 2.06,
  lepen: 23.15,
  zemmour: 7.07,
};

/** Abstention nationale au 1er tour 2022 (% des inscrits, Conseil constitutionnel). */
export const NATIONAL_2022_T1_ABSTENTION = 26.31;

/** 2nd tour du 24 avril 2022, résultat national officiel (Conseil constitutionnel). */
export const NATIONAL_2022_T2 = { macron: 58.55, lepen: 41.45, abstentionPct: 28.01 } as const;
