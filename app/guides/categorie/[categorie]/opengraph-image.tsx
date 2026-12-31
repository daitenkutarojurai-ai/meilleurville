import { GUIDES } from "@/data/guides";
import { GUIDE_CATEGORIES } from "@/lib/guide-categories";
import { familyCardImage, type OgTone } from "@/lib/og-card";

export const alt = "Guides MaVilleIdéale par thème";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Une carte par catégorie de guides (sept), jamais une par guide : chaque guide pointe
// vers la carte de sa catégorie par son `openGraph.images`.
export function generateStaticParams() {
  return GUIDE_CATEGORIES.map((c) => ({ categorie: c.id }));
}

const nf = (n: number) => n.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");
const TONES: OgTone[] = ["indigo", "pink", "cyan"];

type Props = { params: Promise<{ categorie: string }> };

export default async function Image({ params }: Props) {
  const { categorie } = await params;
  const index = GUIDE_CATEGORIES.findIndex((c) => c.id === categorie);
  if (index < 0) return new Response("Not found", { status: 404 });
  const cat = GUIDE_CATEGORIES[index];
  const count = GUIDES.filter((g) => g.category === cat.id).length;

  return familyCardImage({
    badge: "Guides",
    figure: cat.label,
    figureLabel: `${nf(count)} guide${count > 1 ? "s" : ""} pour choisir sa ville`,
    title: "Des guides chiffrés, ville par ville, pour décider où vivre",
    footer: `mavilleideale.fr/guides/categorie/${cat.id}`,
    tone: TONES[index % TONES.length],
  });
}
