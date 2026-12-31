import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { num1 } from "@/lib/serp-lead";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n);
}

/** Note à une décimale pour l'affichage : « 7,1 » sur le site français, « 7.1 » sur le site anglais. */
export function formatScore(score: number | null | undefined, locale?: "fr" | "en"): string {
  if (score == null) return "—";
  return num1(score, locale);
}

/**
 * The seed stores annual sunshine in **hours/year** (Marseille 2 850, Paris 1 630).
 * French readers usually think in **jours d'ensoleillement** (Marseille ≈ 300 j).
 * Météo-France defines a sunny day as ≥4 h direct sun; the empirical conversion
 * is roughly hours / 9.5. We expose both helpers so views stay consistent.
 */
export function sunshineHours(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${formatNumber(value)} h`;
}

export function sunshineDays(value: number | null | undefined): number | null {
  if (value == null) return null;
  return Math.round(value / 9.5);
}

export function formatSunshineDays(value: number | null | undefined): string {
  const d = sunshineDays(value);
  return d == null ? "—" : `${d} j`;
}

/**
 * Single source of truth for the 6-tier score colour scale.
 * Documented in CLAUDE.md — every UI surface that paints a score must
 * route through this function so a change here applies everywhere.
 *
 * **Convention** : l'échelle est celle du site, `10 = bon` — violet au-dessus
 * de 7,5, rouge sous 4. Elle vaut donc UNIQUEMENT pour une valeur orientée
 * « plus c'est haut, mieux c'est ». Trois pièges, tous déjà rencontrés :
 *
 *   ① Une valeur de NUISANCE (`10 = pire` : bruit, stress hydrique, risques
 *      naturels, tension locative, gravité Red Flag) passée telle quelle ici
 *      ressort **verte au pire de l'échelle**. Une telle surface nourrit
 *      `scoreColor` avec l'inverse (`hazardColor = (v) => scoreColor(10 - v)`,
 *      cf. les pages EN bruit / eau / risques) ou utilise une palette par
 *      niveau (`NOISE_LEVEL_COLOR`, `SAFETY_LEVEL_COLOR`, `housingTension.color`…).
 *   ② L'échelle est calée sur 0-10 : un score sur 100 (compatibilité,
 *      `people-like-you`), un pourcentage ou des minutes (`commute-estimate`)
 *      n'ont rien à y faire sans conversion — 38 minutes y tombent dans le vert.
 *   ③ Inverser au moteur plutôt qu'ici est l'erreur inverse : tris, niveaux et
 *      classements doivent garder la valeur brute. L'inversion est toujours au
 *      site d'affichage.
 */
export const SCORE_TIERS = [
  // text = darker -600/-700 shades: the -400/-500 hues fail WCAG AA on white
  // (amber-400 is 1.67:1). bar/hex/bg keep the brighter hues for fills & maps.
  { min: 7.5, text: "text-purple-600", bar: "bg-purple-500", hex: "#A855F7", bg: "bg-purple-500/15 border-purple-500/40", label: "exceptionnel" },
  { min: 7.0, text: "text-green-700",  bar: "bg-green-500",  hex: "#16A34A", bg: "bg-green-500/10 border-green-500/30",   label: "excellent" },
  { min: 6.0, text: "text-lime-700",   bar: "bg-lime-500",   hex: "#84CC16", bg: "bg-lime-500/10 border-lime-500/30",     label: "bon" },
  { min: 5.0, text: "text-amber-700",  bar: "bg-amber-400",  hex: "#F59E0B", bg: "bg-amber-400/10 border-amber-400/30",   label: "moyen" },
  { min: 4.0, text: "text-orange-700", bar: "bg-orange-500", hex: "#F97316", bg: "bg-orange-500/10 border-orange-500/30", label: "en dessous" },
  { min: -Infinity, text: "text-red-600", bar: "bg-red-500", hex: "#EF4444", bg: "bg-red-500/10 border-red-500/30",    label: "mauvais" },
] as const;

function tierFor(score: number) {
  return SCORE_TIERS.find((t) => score >= t.min) ?? SCORE_TIERS[SCORE_TIERS.length - 1];
}

export function scoreColor(score: number): string {
  return tierFor(score).text;
}

export function scoreHex(score: number): string {
  return tierFor(score).hex;
}

export function scoreBg(score: number): string {
  return tierFor(score).bg;
}

export function scoreLabel(score: number): string {
  return tierFor(score).label;
}

export function scoreBarColor(score: number): string {
  return tierFor(score).bar;
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function badgeLabel(level: string): string {
  const labels: Record<string, string> = {
    Explorateur: "Explorateur",
    Cartographe: "Cartographe",
    Ambassadeur: "Ambassadeur",
    Legende: "Légende",
  };
  return labels[level] ?? level;
}

export function badgeColor(level: string): string {
  const colors: Record<string, string> = {
    Explorateur: "text-slate-400 border-slate-600",
    Cartographe: "text-blue-400 border-blue-600",
    Ambassadeur: "text-violet-400 border-violet-600",
    Legende: "text-amber-400 border-amber-600",
  };
  return colors[level] ?? "text-slate-400 border-slate-600";
}
