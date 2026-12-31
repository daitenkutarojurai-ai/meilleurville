import { publishedArticles } from "@/lib/articles";
import { familyCardImage } from "@/lib/og-card";
import { CITIES_COUNT } from "@/lib/site-stats";

export const alt = "Actualités des villes : études, débats, agenda, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// La carte du hub montre l'article à la une, comme la page : son chiffre et son titre.
export default function Image() {
  const lead = publishedArticles()[0];
  if (!lead) {
    return familyCardImage({
      badge: "Actualités",
      figure: String(CITIES_COUNT),
      figureLabel: "villes suivies",
      title: "Études et débats chiffrés, agenda, faits politiques, datés et sourcés",
      footer: "mavilleideale.fr/actualites",
    });
  }
  return familyCardImage({
    badge: "Actualités",
    figure: lead.figure.value,
    figureLabel: lead.figure.label,
    title: lead.title,
    footer: "À la une · mavilleideale.fr/actualites",
  });
}
