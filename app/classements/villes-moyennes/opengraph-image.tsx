import { sizeRankingCard } from "@/lib/ranking-cards";

export const alt = "Classement de villes par taille, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  return sizeRankingCard("villes-moyennes");
}
