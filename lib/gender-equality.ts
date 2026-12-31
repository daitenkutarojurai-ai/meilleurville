// Classement « égalité femmes-hommes » des villes (HQ-155, 2026-12-31).
//
// Huit indicateurs publics par commune, rangés en quatre familles de même poids ou presque. Chaque
// indicateur devient une note sur 10 par rang parmi les villes classées (la médiane vaut 5), sauf
// la maternité (distance, barème fixe) et le sexe du maire et du premier adjoint (10 ou 0).
// Les violences enregistrées sont affichées, jamais notées : le chiffre dépend du nombre de plaintes.
//
// Données : `data/gender-equality.json`, extrait le 2026-12-31 des fichiers publics cités dans
// EQUALITY_SOURCES. Une ville n'est classée que si elle a tous les indicateurs ; seule la part de
// vice-présidentes peut manquer, la note se calcule alors sur les sept autres.
import { CITIES_SEED } from "@/data/cities-seed";
import RAW from "@/data/gender-equality.json";

export type EqualityRaw = {
  insee: string;
  /** Taux d'emploi des 15-64 ans, en %. */
  empF?: number;
  empM?: number;
  /** Part des salariés à temps partiel, en %. */
  ptF?: number;
  ptM?: number;
  /** Salaire net horaire moyen des habitants, en euros, et écart en % du salaire des hommes. */
  wageF?: number;
  wageM?: number;
  payGap?: number;
  mayor?: "F" | "M";
  deputy?: "F" | "M";
  /** Part de femmes parmi les vice-présidents de l'intercommunalité, en %. */
  vpWomen?: number;
  vpN?: number;
  /** Distance à la maternité la plus proche, en km, et nombre de maternités dans la commune. */
  matKm?: number;
  matIn?: number;
  /** Places d'accueil pour 100 enfants de moins de 3 ans. */
  childcare?: number;
  childcareApprox?: boolean;
  /** Violences enregistrées pour 1 000 habitants, moyenne 2023-2025. Contexte seulement. */
  sexViol?: number;
  domViol?: number;
};

const DATA = RAW as Record<string, EqualityRaw>;
type SeedCity = (typeof CITIES_SEED)[number];

export const EQUALITY_WEIGHTS = {
  employment: 18,
  partTime: 12,
  pay: 25,
  mayor: 7,
  deputy: 3,
  vicePresidents: 10,
  childcare: 15,
  maternity: 10,
} as const;
export type EqualityKey = keyof typeof EQUALITY_WEIGHTS;

export const EQUALITY_FAMILIES: { id: string; label: string; keys: EqualityKey[] }[] = [
  { id: "emploi", label: "Emploi", keys: ["employment", "partTime"] },
  { id: "salaire", label: "Salaire", keys: ["pay"] },
  { id: "pouvoir", label: "Pouvoir local", keys: ["mayor", "deputy", "vicePresidents"] },
  { id: "services", label: "Services", keys: ["childcare", "maternity"] },
];

/** Écart d'emploi au-delà duquel le chiffre signale une anomalie de recensement, pas une avance des femmes. */
export const EMPLOYMENT_ATYPICAL = 2.5;
/** Villes écartées à la main : une garnison y gonfle le taux d'emploi des hommes. */
const MANUAL_UNRANKED: Record<string, string> = {
  calvi: "une garnison gonfle le taux d'emploi des hommes",
};
export const MATERNITY_FULL_KM = 5;
export const MATERNITY_ZERO_KM = 45;

export type EqualityRow = {
  city: SeedCity;
  raw: Required<Pick<EqualityRaw, "empF" | "empM" | "ptF" | "ptM" | "payGap" | "mayor" | "matKm" | "childcare">> & EqualityRaw;
  /** Écart d'emploi (hommes moins femmes) et de temps partiel (femmes moins hommes), en points. */
  empGap: number;
  ptGap: number;
  /** `null` : indicateur inconnu pour cette ville, la note se calcule sur les autres. */
  scores: Record<EqualityKey, number | null>;
  families: Record<string, number>;
  /** Note sur 10, arrondie à une décimale : c'est elle qui fait le rang. */
  total: number;
  exact: number;
  rank: number;
};
export type EqualityUnranked = { city: SeedCity; reason: string };

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Note sur 10 par rang : part des villes moins bien placées, les ex æquo comptant pour moitié. */
function rankScore(value: number, all: readonly number[], higherIsBetter: boolean): number {
  let worse = 0;
  let same = 0;
  for (const v of all) {
    if (v === value) same++;
    else if (higherIsBetter ? v < value : v > value) worse++;
  }
  return (10 * (worse + same / 2)) / all.length;
}

function build() {
  const ranked: Omit<EqualityRow, "scores" | "families" | "total" | "exact" | "rank">[] = [];
  const unranked: EqualityUnranked[] = [];
  for (const city of CITIES_SEED) {
    const r = DATA[city.slug];
    if (!r) {
      unranked.push({ city, reason: "pas de données" });
      continue;
    }
    if (MANUAL_UNRANKED[city.slug]) {
      unranked.push({ city, reason: MANUAL_UNRANKED[city.slug] });
      continue;
    }
    if (r.empF == null || r.empM == null || r.ptF == null || r.ptM == null || r.payGap == null) {
      unranked.push({ city, reason: "emploi ou salaire non publié" });
      continue;
    }
    if (r.empF - r.empM > EMPLOYMENT_ATYPICAL) {
      unranked.push({ city, reason: "écart d'emploi atypique" });
      continue;
    }
    if (r.mayor == null) {
      unranked.push({ city, reason: "élus non renseignés" });
      continue;
    }
    if (r.childcare == null) {
      unranked.push({ city, reason: "accueil des jeunes enfants non publié (moins de 10 000 habitants)" });
      continue;
    }
    if (r.matKm == null) {
      unranked.push({ city, reason: "distance à la maternité non calculée" });
      continue;
    }
    ranked.push({
      city,
      raw: r as EqualityRow["raw"],
      empGap: round1(r.empM - r.empF),
      ptGap: round1(r.ptF - r.ptM),
    });
  }

  // Un écart en faveur des femmes ne rapporte pas plus qu'une égalité : on note le retard, pas l'avance.
  const emp = ranked.map((x) => Math.max(0, x.empGap));
  const pt = ranked.map((x) => Math.max(0, x.ptGap));
  const pay = ranked.map((x) => Math.max(0, x.raw.payGap));
  // Au-delà de la parité, pas de bonus : 60 % de vice-présidentes ne vaut pas mieux que 50 %.
  const vp = ranked.flatMap((x) => (x.raw.vpWomen == null ? [] : [Math.min(50, x.raw.vpWomen)]));
  const care = ranked.map((x) => x.raw.childcare);

  const scored = ranked.map((x, i) => {
    const scores: Record<EqualityKey, number | null> = {
      employment: rankScore(emp[i], emp, false),
      partTime: rankScore(pt[i], pt, false),
      pay: rankScore(pay[i], pay, false),
      mayor: x.raw.mayor === "F" ? 10 : 0,
      deputy: x.raw.deputy === "F" ? 10 : x.raw.deputy === "M" ? 0 : 5,
      vicePresidents: x.raw.vpWomen == null ? null : rankScore(Math.min(50, x.raw.vpWomen), vp, true),
      childcare: rankScore(care[i], care, true),
      maternity:
        x.raw.matKm <= MATERNITY_FULL_KM
          ? 10
          : x.raw.matKm >= MATERNITY_ZERO_KM
            ? 0
            : (10 * (MATERNITY_ZERO_KM - x.raw.matKm)) / (MATERNITY_ZERO_KM - MATERNITY_FULL_KM),
    };
    const mean = (keys: EqualityKey[]) => {
      const known = keys.filter((k) => scores[k] != null);
      const w = known.reduce((a, k) => a + EQUALITY_WEIGHTS[k], 0);
      return known.reduce((a, k) => a + (scores[k] as number) * EQUALITY_WEIGHTS[k], 0) / w;
    };
    const exact = mean(Object.keys(EQUALITY_WEIGHTS) as EqualityKey[]);
    const families: Record<string, number> = {};
    for (const f of EQUALITY_FAMILIES) families[f.id] = round1(mean(f.keys));
    return { ...x, scores, families, exact, total: round1(exact) };
  });
  scored.sort((a, b) => b.total - a.total || b.exact - a.exact || a.city.name.localeCompare(b.city.name, "fr"));
  const rows: EqualityRow[] = scored.map((x) => ({ ...x, rank: scored.filter((y) => y.total > x.total).length + 1 }));
  unranked.sort((a, b) => a.city.name.localeCompare(b.city.name, "fr"));
  return { rows, unranked };
}

const BUILT = build();
/** Villes classées, de la plus égalitaire à la moins égalitaire. */
export const EQUALITY_RANKED: readonly EqualityRow[] = BUILT.rows;
export const EQUALITY_UNRANKED: readonly EqualityUnranked[] = BUILT.unranked;

export function equalityOf(slug: string): EqualityRow | undefined {
  return EQUALITY_RANKED.find((r) => r.city.slug === slug);
}
export function equalityRaw(slug: string): EqualityRaw | undefined {
  return DATA[slug];
}

/** Maires dont le sexe est connu, sur toutes les villes du site (classées ou non). */
export const EQUALITY_MAYORS = (() => {
  const known = CITIES_SEED.filter((c) => DATA[c.slug]?.mayor);
  return { known: known.length, women: known.filter((c) => DATA[c.slug]?.mayor === "F").length };
})();

export const EQUALITY_SOURCES: { label: string; href: string }[] = [
  { label: "Insee, recensement de la population 2023 : emploi et temps partiel par sexe", href: "https://www.insee.fr/fr/metadonnees/source/serie/s1321" },
  { label: "Insee, base Tous salariés 2022 : salaire net horaire par sexe, au lieu de résidence", href: "https://www.insee.fr/fr/metadonnees/source/serie/s1998" },
  { label: "Ministère de l'Intérieur, Répertoire national des élus, mise à jour du 20 novembre 2026", href: "https://www.data.gouv.fr/datasets/repertoire-national-des-elus-1" },
  { label: "Insee, Base permanente des équipements 2025 : maternités", href: "https://www.insee.fr/fr/metadonnees/source/serie/s1161" },
  { label: "Caisse nationale des allocations familiales, taux de couverture de l'accueil du jeune enfant 2024", href: "https://data.caf.fr/" },
  { label: "Ministère de l'Intérieur (SSMSI), délinquance enregistrée par commune 2025", href: "https://www.data.gouv.fr/datasets/bases-statistiques-communale-departementale-et-regionale-de-la-delinquance-enregistree-par-la-police-et-la-gendarmerie-nationales" },
];
