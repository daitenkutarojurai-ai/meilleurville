/**
 * Classement à jour à proposer au bas d'un guide : le guide aide à choisir, la page de
 * classement porte la liste complète et recalculée. Un guide absent de la table n'affiche rien.
 */
export interface GuideRanking {
  href: string;
  label: string;
  text: string;
}

const MID: GuideRanking = {
  href: "/classements/villes-moyennes",
  label: "Classement des villes moyennes",
  text: "La liste complète par région, avec le loyer estimé et les points forts de chaque ville.",
};
const SMALL: GuideRanking = {
  href: "/classements/petites-villes",
  label: "Classement des petites villes",
  text: "Moins de 20 000 habitants, classées par note, avec le loyer estimé.",
};
const LARGE: GuideRanking = {
  href: "/classements/grandes-villes",
  label: "Classement des grandes villes",
  text: "Toutes celles de 100 000 habitants et plus, avec leurs points forts et leur point faible.",
};

export const GUIDE_RANKINGS: Record<string, readonly GuideRanking[]> = {
  "villes-moyennes-ou-il-fait-bon-vivre-2027": [MID],
  "grande-ville-ou-ville-moyenne-ou-vit-on-le-mieux": [LARGE, MID, SMALL],
  "vivre-campagne-vs-ville-moyenne-france-2025": [MID, SMALL],
  "petites-villes-50000-habitants-tout-france-2026": [SMALL, MID],
  "petites-villes-qualite-de-vie-france-2025": [SMALL],
  "ou-etudier-en-france-en-2027-grandes-villes-etudiantes": [LARGE],
};
