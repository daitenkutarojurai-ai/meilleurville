import { familyCardImage } from "@/lib/og-card";
import { allPoliticalLeans } from "@/lib/political-lean";

export const alt = "Présidentielle 2027 : sondages, dates et projection par ville, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  return familyCardImage({
    badge: "Présidentielle 2027",
    figure: String(allPoliticalLeans().length),
    figureLabel: "villes avec une projection du 1er tour",
    title: "Sondages, dates, candidats et projection du vote ville par ville",
    footer: "mavilleideale.fr/presidentielle-2027",
    tone: "cyan",
  });
}
