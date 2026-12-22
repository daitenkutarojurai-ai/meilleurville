import { CITIES_LIGHT } from "@/lib/cities-light";
import { scoreColor } from "@/lib/utils";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * Index A → Z de toutes les villes, en une chaîne HTML (à poser dans le `<ul>` avec
 * dangerouslySetInnerHTML). Serveur seulement.
 *
 * Rendu en JSX, chaque ligne coûte deux fois : son HTML, puis ses éléments React en JSON dans la
 * charge RSC (~400 octets). En chaîne, la charge RSC ne porte que le texte. Les liens restent de
 * vrais `<a href>` dans le HTML statique. Les styles viennent du `<ul>` parent ; seule la couleur
 * du score est propre à la ligne.
 */
export function cityIndexHtml(locale: "fr" | "en", withScore = true): string {
  const base = locale === "en" ? "/cities/" : "/villes/";
  return [...CITIES_LIGHT]
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .map((c) => {
      const s = c.scores.global;
      const n = locale === "en" ? s.toFixed(1) : s.toFixed(1).replace(".", ",");
      const link = `<a href="${base}${c.slug}">${esc(c.name)}</a>`;
      return `<li>${link}${withScore ? ` <b class="${scoreColor(s)}">${n}</b>` : ""}</li>`;
    })
    .join("");
}
