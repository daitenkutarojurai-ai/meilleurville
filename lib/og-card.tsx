// Carte de partage d'une famille de pages (HQ-150) : un titre, un chiffre clé, aux couleurs
// du design « Couleurs ». Même gabarit que la carte des articles (`app/actualites/[slug]`),
// pour qu'un lien du site se reconnaisse dans un fil quel que soit le type de page.
//
// Pas d'emoji ni de police distante : rien n'est téléchargé pendant le build.
// Appelée par les `opengraph-image.tsx` ; un par hub, un par classement, un par catégorie
// de guides. Jamais un par guide, par paire ou par sous-page ville : le build exporte déjà
// environ 20 000 pages.
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export type OgTone = "indigo" | "pink" | "cyan";

export interface FamilyCard {
  /** Pastille en haut à droite : le type de page (« Classement 2027 », « Guides »). */
  badge: string;
  /** La grande ligne : un chiffre ou un nom de ville. */
  figure: string;
  /** Ce que la grande ligne mesure. */
  figureLabel: string;
  title: string;
  /** Dernière ligne, par exemple « mavilleideale.fr/guides ». */
  footer: string;
  tone?: OgTone;
}

// Indigo, rose et cyan seulement : les verts, ambres et rouges restent réservés aux
// six paliers de score (CLAUDE.md § Design identity).
const TONES: Record<OgTone, { bg: string; accent: string; label: string; footer: string }> = {
  indigo: {
    bg: "linear-gradient(135deg, #EEF2FF 0%, #FCE7F3 55%, #E0F2FE 100%)",
    accent: "#4F46E5",
    label: "#4338CA",
    footer: "#6366F1",
  },
  pink: {
    bg: "linear-gradient(135deg, #FCE7F3 0%, #EEF2FF 55%, #E0F2FE 100%)",
    accent: "#DB2777",
    label: "#BE185D",
    footer: "#DB2777",
  },
  cyan: {
    bg: "linear-gradient(135deg, #E0F2FE 0%, #EEF2FF 55%, #FCE7F3 100%)",
    accent: "#0891B2",
    label: "#0E7490",
    footer: "#0891B2",
  },
};

/** Taille de la grande ligne : un nombre court remplit la carte, un nom de ville long tient sur deux lignes. */
function figureSize(text: string): number {
  const n = text.length;
  if (n > 30) return 62;
  if (n > 22) return 76;
  if (n > 15) return 96;
  if (n > 9) return 120;
  if (n > 6) return 150;
  return 190;
}

export function familyCardImage(card: FamilyCard): ImageResponse {
  const tone = TONES[card.tone ?? "indigo"];
  const titleSize = card.title.length > 70 ? 38 : 46;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: tone.bg,
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "52px 60px",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <svg width="40" height="40" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="7" fill="#4F46E5" />
              <path d="M16 4C11.13 4 7 8.13 7 13c0 8 9 15 9 15s9-7 9-15c0-4.87-4.13-9-9-9z" fill="white" />
              <circle cx="16" cy="13" r="3.5" fill="#4F46E5" />
            </svg>
            <span style={{ color: "#312E81", fontSize: "26px", fontWeight: 800 }}>MaVilleIdéale</span>
          </div>
          <div
            style={{
              display: "flex",
              background: tone.accent,
              borderRadius: "999px",
              padding: "8px 20px",
              color: "#FFFFFF",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            {card.badge}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              color: tone.accent,
              fontSize: `${figureSize(card.figure)}px`,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: card.figure.length > 9 ? "-1px" : "-3px",
            }}
          >
            {card.figure}
          </div>
          <div style={{ display: "flex", color: tone.label, fontSize: "30px", fontWeight: 600, marginTop: "10px" }}>
            {card.figureLabel}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", color: "#1E1B4B", fontSize: `${titleSize}px`, fontWeight: 800, lineHeight: 1.12 }}>
            {card.title}
          </div>
          <div style={{ display: "flex", color: tone.footer, fontSize: "22px", fontWeight: 600 }}>{card.footer}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}

/**
 * La tête d'un classement dite sans fabriquer de rang : une ville seule en tête porte son nom,
 * deux ou trois ex æquo sont cités ensemble, au-delà la carte donne leur nombre.
 * `sorted` est trié du meilleur au moins bon ; `score` rend la note telle que la page l'affiche.
 */
export function rankingLead<T>(
  sorted: readonly T[],
  score: (x: T) => number,
  name: (x: T) => string,
  poolLabel: string,
): { figure: string; figureLabel: string } | null {
  if (sorted.length === 0) return null;
  const top = score(sorted[0]);
  const tied = sorted.filter((x) => score(x) === top);
  const note = `${top.toFixed(1).replace(".", ",")}/10`;
  if (tied.length === 1) return { figure: name(tied[0]), figureLabel: `${note} · n° 1 ${poolLabel}` };
  if (tied.length <= 3) {
    const names = tied.map(name);
    return {
      figure: `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`,
      figureLabel: `${note} · ex æquo en tête ${poolLabel}`,
    };
  }
  return { figure: `${tied.length} villes`, figureLabel: `ex æquo en tête à ${note} ${poolLabel}` };
}
