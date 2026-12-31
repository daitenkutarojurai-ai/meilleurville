import { CHEAP_T2_MAX, CHEAPEST_CITIES } from "@/lib/cheapest-rents";
import { familyCardImage } from "@/lib/og-card";

export const alt = "Villes les moins chères de France 2027, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Un seuil de loyer, pas un podium : la carte donne le nombre de villes sous le seuil.
export default function Image() {
  const count = CHEAPEST_CITIES.length;
  return familyCardImage({
    badge: "Classement 2027",
    figure: `${count} ville${count > 1 ? "s" : ""}`,
    figureLabel: `où un T2 se loue ${CHEAP_T2_MAX} € par mois ou moins`,
    title: "Villes les moins chères de France 2027",
    footer: "mavilleideale.fr/classements/villes-moins-cheres",
    tone: "pink",
  });
}
