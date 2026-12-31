import { CITIES_SEED } from "@/data/cities-seed";
import { familyCardImage, rankingLead } from "@/lib/og-card";
import { RANKING_META, getRankedCities, type RankingSlug } from "@/lib/rankings";

export const alt = "Classement de villes, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Export statique : une carte par classement, produite au build.
export function generateStaticParams() {
  return Object.keys(RANKING_META).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  if (!(slug in RANKING_META)) return new Response("Not found", { status: 404 });
  const meta = RANKING_META[slug as RankingSlug];
  // Même calcul que la page : le classeur du site, note arrondie au dixième.
  const ranked = getRankedCities(slug as RankingSlug);
  const pool =
    ranked.length === CITIES_SEED.length ? `sur les ${ranked.length} villes du site` : `sur ${ranked.length} villes du site`;
  const lead = rankingLead(ranked, (r) => r.score, (r) => r.city.name, pool);

  return familyCardImage({
    badge: "Classement 2027",
    figure: lead?.figure ?? meta.label,
    figureLabel: lead?.figureLabel ?? pool,
    title: meta.headline,
    footer: `mavilleideale.fr/classements/${slug}`,
    tone: "pink",
  });
}
