import { CITIES_SEED } from "@/data/cities-seed";
import { familyCardImage } from "@/lib/og-card";
import { RANKINGS_COUNT } from "@/lib/site-stats";

export const alt = "Classements 2027 des villes, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  return familyCardImage({
    badge: "Classements 2027",
    figure: String(RANKINGS_COUNT),
    figureLabel: `classements thématiques sur ${CITIES_SEED.length} villes`,
    title: "Villes où il fait bon vivre : télétravail, famille, budget, sécurité, soleil",
    footer: "mavilleideale.fr/classements",
    tone: "pink",
  });
}
