import { EQUALITY_RANKED } from "@/lib/gender-equality";
import { dec } from "@/lib/articles/format";
import { familyCardImage } from "@/lib/og-card";

export const alt = "Égalité femmes-hommes : le classement des villes, MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Le chiffre de la carte : la meilleure note, avec la ou les villes qui la portent (ex æquo compris).
export default function Image() {
  const top = EQUALITY_RANKED.filter((r) => r.rank === 1);
  const names = top.length <= 2 ? top.map((r) => r.city.name).join(" et ") : `${top.length} villes ex æquo`;
  return familyCardImage({
    badge: "Classement 2027",
    figure: `${dec(top[0].total)}/10`,
    figureLabel: `${names} en tête de ${EQUALITY_RANKED.length} villes classées`,
    title: "Égalité femmes-hommes : le classement des villes",
    footer: "mavilleideale.fr/classements/egalite-femmes-hommes",
    tone: "pink",
  });
}
