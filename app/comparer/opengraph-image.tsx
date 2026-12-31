import { CITIES_SEED } from "@/data/cities-seed";
import { familyCardImage } from "@/lib/og-card";

export const alt = "Comparer des villes françaises, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  return familyCardImage({
    badge: "Comparateur",
    figure: String(CITIES_SEED.length),
    figureLabel: "villes à comparer côte à côte",
    title: "Comparer deux ou trois villes : qualité de vie, coût, transport, sécurité",
    footer: "mavilleideale.fr/comparer",
    tone: "cyan",
  });
}
