import { GUIDES } from "@/data/guides";
import { familyCardImage } from "@/lib/og-card";

export const alt = "Guides pour bien choisir sa ville, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

const nf = (n: number) => n.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");

export default function Image() {
  return familyCardImage({
    badge: "Guides",
    figure: nf(GUIDES.length),
    figureLabel: "guides pour choisir sa ville",
    title: "Télétravail, famille, budget, à faire et à voir : bien choisir sa ville",
    footer: "mavilleideale.fr/guides",
  });
}
