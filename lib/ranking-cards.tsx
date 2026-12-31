// Cartes de partage des classements qui ont leur propre dossier sous `app/classements/`
// (HQ-150). Chaque `opengraph-image.tsx` tient en une ligne et appelle l'une de ces fonctions :
// la tête du classement vient du même calcul que la page, jamais d'une copie.
import { familyCardImage, rankingLead } from "@/lib/og-card";
import { getOwnerRanking, rankByOwnerScore } from "@/lib/owner-rankings";
import { SIZE_H1, sizeCities, sizeRankingDef, type SizeSlug } from "@/lib/size-rankings";

/** Classements « owner score » : le premier palier publié, ex æquo compris. */
export function ownerRankingCard(slug: string) {
  const def = getOwnerRanking(slug);
  if (!def) return new Response("Not found", { status: 404 });
  const ranking = rankByOwnerScore(def.scoreKey);
  const first = ranking.tiers[0];
  const pool = `sur ${ranking.pool} villes notées`;
  const lead = first ? rankingLead(first.cities, () => first.score, (c) => c.name, pool) : null;

  return familyCardImage({
    badge: "Classement 2027",
    figure: lead?.figure ?? def.label,
    figureLabel: lead?.figureLabel ?? pool,
    title: def.metaTitle.replace(/ — .*$/, ""),
    footer: `mavilleideale.fr/classements/${def.slug}`,
    tone: "pink",
  });
}

/** Classements par taille de ville : les villes de rang 1 dans leur taille. */
export function sizeRankingCard(slug: SizeSlug) {
  const def = sizeRankingDef(slug);
  const cities = sizeCities(slug);
  const first = cities.filter((c) => c.rank === 1);
  const top = first[0] ? Math.round(first[0].score * 10) / 10 : 0;
  const lead = rankingLead(first, () => top, (c) => c.name, `sur ${cities.length} ${def.plural}`);

  return familyCardImage({
    badge: "Classement 2027",
    figure: lead?.figure ?? def.plural,
    figureLabel: lead?.figureLabel ?? `${cities.length} ${def.plural}`,
    title: SIZE_H1[slug],
    footer: `mavilleideale.fr/classements/${slug}`,
    tone: "pink",
  });
}
