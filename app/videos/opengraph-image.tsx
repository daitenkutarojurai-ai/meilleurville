import { familyCardImage } from "@/lib/og-card";
import { allVideos } from "@/lib/videos";

export const alt = "Les vidéos MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  const count = allVideos().length;
  return familyCardImage({
    badge: "Vidéos",
    figure: String(count),
    figureLabel: count > 1 ? "vidéos sur les villes de France" : "vidéo sur les villes de France",
    title: "Débats sur la carte, duels de villes, classements et tops régionaux",
    footer: "mavilleideale.fr/videos",
    tone: "pink",
  });
}
