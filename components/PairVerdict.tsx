// Verdict visible dès l'en-tête de /comparer/<a>-vs-<b> (et /compare/ côté EN).
// Composant serveur, zéro JS : le verdict animé de VsBattle arrive après ~2 s
// et en bas du bloc ; ici la réponse est lisible au premier écran, sans animation.
// Notes lues sur CITIES_SEED (valeurs rendues), jamais sur le littéral du seed.

import Link from "@/components/AppLink";
import { scoreColor } from "@/lib/utils";
import { getHousing } from "@/data/housing";
import type { CitySeed } from "@/data/cities-seed";

type Key = keyof CitySeed["scores"];

const AXES: Array<{ key: Key; fr: string; en: string }> = [
  { key: "life", fr: "qualité de vie", en: "quality of life" },
  { key: "transport", fr: "transports", en: "transport" },
  { key: "nature", fr: "nature", en: "nature" },
  { key: "cost", fr: "coût de la vie", en: "cost of living" },
  { key: "safety", fr: "sécurité", en: "safety" },
  { key: "culture", fr: "culture", en: "culture" },
  { key: "remoteWork", fr: "télétravail", en: "remote work" },
  { key: "schools", fr: "écoles", en: "schools" },
];

type Side = Pick<CitySeed, "name" | "slug" | "scores">;

const fmt = (n: number, locale: "fr" | "en") =>
  n.toFixed(1).replace(".", locale === "fr" ? "," : ".");

function topAxes(x: Side, y: Side, locale: "fr" | "en") {
  return AXES.map((ax) => ({ ax, d: x.scores[ax.key] - y.scores[ax.key] }))
    .filter(({ d }) => d >= 0.3)
    .sort((p, q) => q.d - p.d)
    .slice(0, 3)
    .map(({ ax, d }) => `${locale === "fr" ? ax.fr : ax.en} (+${fmt(d, locale)})`);
}

export function PairVerdict({ a, b, locale = "fr" }: { a: Side; b: Side; locale?: "fr" | "en" }) {
  const fr = locale === "fr";
  const ga = a.scores.global;
  const gb = b.scores.global;
  const lead = ga > gb ? a : gb > ga ? b : null;
  const other = lead === a ? b : a;
  const winsA = topAxes(a, b, locale);
  const winsB = topAxes(b, a, locale);
  const ha = getHousing(a.slug)?.avgRentT2;
  const hb = getHousing(b.slug)?.avgRentT2;
  const fmtEur = (n: number) => n.toLocaleString(fr ? "fr-FR" : "en-GB");
  const cityPath = fr ? "villes" : "cities";

  return (
    <div className="mt-6 max-w-3xl rounded-2xl bg-white ring-1 ring-[#C7D2FE] shadow-[0_14px_34px_-24px_rgba(79,70,229,0.6)] p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#4338CA]">
        {fr ? "Le verdict en 10 secondes" : "The verdict in 10 seconds"}
      </p>
      <p className="mt-1.5 text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
        {lead ? (
          <>
            {fr ? `${lead.name} devance ${other.name} : ` : `${lead.name} edges ${other.name}: `}
            <span className={`font-mono-data ${scoreColor(lead.scores.global)}`}>{fmt(lead.scores.global, locale)}</span>
            {fr ? " contre " : " vs "}
            <span className={`font-mono-data ${scoreColor(other.scores.global)}`}>{fmt(other.scores.global, locale)}</span>
            <span className="text-sm font-medium text-[var(--text-tertiary)]">{fr ? " sur 10 au score global." : " out of 10 overall."}</span>
          </>
        ) : fr ? (
          `${a.name} et ${b.name} font jeu égal au score global (${fmt(ga, locale)}/10).`
        ) : (
          `${a.name} and ${b.name} tie overall (${fmt(ga, locale)}/10).`
        )}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-secondary)]">
        {([[a, winsA, "#4338CA"], [b, winsB, "#BE185D"]] as const).map(([c, w, col]) => (
          <li key={c.slug}>
            <span className="font-semibold" style={{ color: col }}>{c.name}</span>
            {w.length > 0
              ? `${fr ? " gagne sur : " : " wins on: "}${w.join(", ")}.`
              : fr ? " ne prend l'avantage nettement sur aucun critère." : " has no clear edge on any criterion."}
          </li>
        ))}
        {ha && hb && ha !== hb && (
          <li>
            {fr ? "Loyer T2 : " : "2-room rent: "}
            <span className="font-semibold">{(ha < hb ? a : b).name}</span>
            {fr
              ? ` à ${fmtEur(Math.min(ha, hb))} € contre ${fmtEur(Math.max(ha, hb))} € par mois.`
              : ` at €${fmtEur(Math.min(ha, hb))} vs €${fmtEur(Math.max(ha, hb))} a month.`}
          </li>
        )}
      </ul>
      <p className="mt-3 text-xs text-[var(--text-tertiary)]">
        {fr
          ? "Notes sur 10 : plus c'est haut, mieux c'est (y compris pour le coût de la vie)."
          : "Scores out of 10: higher is better (including cost of living)."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <a href="#duel" className="rounded-full bg-[#E0E7FF] px-3 py-1.5 text-[#4338CA] hover:bg-[#C7D2FE]">{fr ? "Le duel détaillé ↓" : "Full breakdown ↓"}</a>
        <a href="#profils" className="rounded-full bg-[#FCE7F3] px-3 py-1.5 text-[#BE185D] hover:bg-[#FBCFE8]">{fr ? "Quel profil ? ↓" : "Which profile? ↓"}</a>
        <Link href={`/${cityPath}/${a.slug}`} className="rounded-full bg-[#F1F0FF] px-3 py-1.5 text-[#4338CA] hover:bg-[#E0E7FF]">{fr ? `Fiche ${a.name}` : `${a.name} profile`}</Link>
        <Link href={`/${cityPath}/${b.slug}`} className="rounded-full bg-[#F1F0FF] px-3 py-1.5 text-[#4338CA] hover:bg-[#E0E7FF]">{fr ? `Fiche ${b.name}` : `${b.name} profile`}</Link>
      </div>
    </div>
  );
}
