"use client";

import { useMemo, useState } from "react";
import Link from "@/components/AppLink";
import { LazyFrance3D } from "@/components/france3d/LazyFrance3D";
import type { Item3D } from "@/components/france3d/France3D";
import type { ReliefDept, ReliefMetric } from "@/lib/relief-data";
import { scoreHex } from "@/lib/utils";

const ORDER: ReliefMetric[] = ["price", "rent", "sun", "score"];

// One hue per measure, dark to light: the highest volumes are the brightest on
// the night background. The score keeps the tier colours used across the site.
const RAMP: Record<Exclude<ReliefMetric, "score">, string[]> = {
  price: ["#5B21B6", "#9D2BB5", "#DB2777", "#F472B6", "#FCE7F3"],
  rent: ["#1D4F91", "#1478B0", "#0EA5C6", "#4FD3E6", "#CFFAFE"],
  sun: ["#8A3B12", "#C2570C", "#F08C1A", "#FBBF24", "#FEF3C7"],
};
const NO_DATA = "#6B6A8F";

function rampAt(stops: string[], t: number): string {
  const x = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(x), k = x - i;
  const at = (h: string, o: number) => parseInt(h.slice(o, o + 2), 16);
  return "#" + [1, 3, 5].map((o) => Math.round(at(stops[i], o) + (at(stops[i + 1], o) - at(stops[i], o)) * k).toString(16).padStart(2, "0")).join("");
}

const TEXT = {
  fr: {
    kicker: "Carte 3D", title: "La France en relief",
    intro: "Plus un département est haut, plus la valeur est élevée. Changez de mesure, tournez la carte, touchez un département.",
    chips: { price: "Prix au m²", rent: "Loyer d'un T2", sun: "Ensoleillement", score: "Note moyenne" },
    emoji: { price: "🏠", rent: "🔑", sun: "☀️", score: "⭐" },
    unit: { price: " €/m²", rent: " €/mois", sun: " h/an", score: "/10" },
    top: { price: "Les plus chers", rent: "Loyers les plus hauts", sun: "Les plus ensoleillés", score: "Les mieux notés" },
    low: { price: "Les moins chers", rent: "Loyers les plus bas", sun: "Les moins ensoleillés", score: "Les moins bien notés" },
    note: {
      price: "Appartements vendus en 2024 et 2025 dans les villes que nous suivons (médianes DVF, pondérées par le nombre de ventes). Le Bas-Rhin, le Haut-Rhin et la Moselle, en gris, ne sont pas publiés dans cette base.",
      rent: "Loyer moyen d'un deux-pièces dans les villes que nous suivons, moyenne simple par département.",
      sun: "Heures de soleil par an, moyenne des villes que nous suivons dans le département.",
      score: "Note globale moyenne des villes que nous suivons dans le département.",
    },
    scale: "Les hauteurs vont de la valeur la plus basse à la plus haute, pas de zéro : elles montrent les écarts en les accentuant.",
    none: "Pas de prix publié",
    noGl: "Votre navigateur n'affiche pas la 3D. Les départements en tête et en queue sont listés ci-dessous.",
    cities: (n: number) => `${n} ville${n > 1 ? "s" : ""} suivie${n > 1 ? "s" : ""}`,
    credit: "Contours : IGN.",
  },
  en: {
    kicker: "3D map", title: "France in relief",
    intro: "The taller the department, the higher the value. Switch measure, turn the map, tap a department.",
    chips: { price: "Price per m²", rent: "One-bed rent", sun: "Sunshine", score: "Average score" },
    emoji: { price: "🏠", rent: "🔑", sun: "☀️", score: "⭐" },
    unit: { price: "/m²", rent: "/month", sun: " h/year", score: "/10" },
    top: { price: "Most expensive", rent: "Highest rents", sun: "Sunniest", score: "Best rated" },
    low: { price: "Cheapest", rent: "Lowest rents", sun: "Least sunny", score: "Lowest rated" },
    note: {
      price: "Flats sold in 2024 and 2025 in the cities we track (DVF medians, weighted by number of sales). Bas-Rhin, Haut-Rhin and Moselle, in grey, are not published in that database.",
      rent: "Average rent of a one-bedroom flat (T2) in the cities we track, simple average per department.",
      sun: "Hours of sunshine per year, average of the cities we track in the department.",
      score: "Average overall score of the cities we track in the department.",
    },
    scale: "Heights run from the lowest value to the highest, not from zero: they show the gaps by exaggerating them.",
    none: "No published price",
    noGl: "Your browser cannot show the 3D map. The departments at both ends are listed below.",
    cities: (n: number) => `${n} cit${n > 1 ? "ies" : "y"} tracked`,
    credit: "Outlines: IGN.",
  },
} as const;

// Prices and rents bunch up far under Paris. Heights stay proportional; the
// colour is on a log scale so the other 90 departments can be told apart.
const isLog = (m: ReliefMetric) => m === "price" || m === "rent";
const tone = (v: number, min: number, max: number, m: ReliefMetric) =>
  isLog(m) ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min);

export function ReliefFrance({ depts, locale = "fr", initial = "price" }: { depts: ReliefDept[]; locale?: "fr" | "en"; initial?: ReliefMetric }) {
  const t = TEXT[locale];
  const [metric, setMetric] = useState<ReliefMetric>(initial);
  const [gl, setGl] = useState(true);

  const show = (v: number, m: ReliefMetric) => {
    const n = m === "score" ? v.toFixed(1).replace(".", locale === "fr" ? "," : ".") : v.toLocaleString(locale === "fr" ? "fr-FR" : "en-GB").replace(/\u202f/g, "\u00a0");
    return locale === "en" && (m === "price" || m === "rent") ? `€${n}${t.unit[m]}` : `${n}${t.unit[m]}`;
  };
  const href = (d: ReliefDept) => (locale === "en" ? `/departments/${d.slug}` : `/departements/${d.slug}`);

  const { items, ranked, min, max } = useMemo(() => {
    const ranked = depts.filter((d) => d.values[metric] !== null).sort((a, b) => b.values[metric]! - a.values[metric]! || a.name.localeCompare(b.name));
    const max = ranked[0].values[metric]!, min = ranked[ranked.length - 1].values[metric]!;
    const items: Item3D[] = depts.map((d) => {
      const v = d.values[metric];
      const k = v === null ? 0 : (v - min) / (max - min);
      return {
        id: d.code, codes: [d.code], name: `${d.name} (${d.code})`, short: d.name, sub: t.cities(d.cities), href: href(d), h: k,
        value: v === null ? t.none : show(v, metric),
        color: v === null ? NO_DATA : metric === "score" ? scoreHex(Math.round(v * 10) / 10) : rampAt(RAMP[metric], tone(v, min, max, metric)),
      };
    });
    return { items, ranked, min, max };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depts, metric, locale]);

  const labelIds = useMemo(() => {
    const ids = ranked.map((d) => d.code);
    return [...new Set([...ids.slice(0, 5), ids[ids.length - 1], ...["13", "33", "59", "29", "69", "67"].filter((c) => ids.includes(c))])];
  }, [ranked]);

  const list = (title: string, rows: ReliefDept[]) => (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-widest text-[#C7D2FE]">{title}</h3>
      <ol className="mt-2 space-y-1">
        {rows.map((d) => (
          <li key={d.code}>
            <Link href={href(d)} className="flex min-h-9 items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-1.5 text-sm text-white ring-1 ring-white/10 transition-colors hover:bg-white/15">
              <span className="truncate">{d.name}</span>
              <span className="shrink-0 font-mono-data font-bold">{show(d.values[metric]!, metric)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[#312E81]/50 p-4 shadow-2xl shadow-[var(--accent)]/20 sm:p-6"
      style={{ background: "radial-gradient(ellipse 80% 100% at 50% 0%, #3B34A8 0%, #251D72 50%, #170F3D 100%)" }}
    >
      <p className="text-[11px] font-bold uppercase tracking-widest text-[#C7D2FE]">{t.kicker}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#E0E7FF]">{t.intro}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {ORDER.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={metric === m}
            onClick={() => setMetric(m)}
            className={
              "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors " +
              (metric === m ? "border-white bg-white text-[#312E81]" : "border-[#A5B4FC]/30 bg-white/5 text-[#E0E7FF] hover:bg-white/15")
            }
          >
            <span aria-hidden className="mr-1.5">{t.emoji[m]}</span>{t.chips[m]}
          </button>
        ))}
      </div>

      <div className="mt-2 grid gap-6 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          {gl ? (
            <LazyFrance3D items={items} labelIds={labelIds} locale={locale} onUnavailable={() => setGl(false)} ariaLabel={`${t.title} : ${t.chips[metric]}. ${t.note[metric]}`} />
          ) : (
            <p className="my-10 rounded-xl bg-white/10 px-4 py-3 text-sm text-[#E0E7FF]">{t.noGl}</p>
          )}
        </div>
        <div className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1 lg:pt-6">
          {list(t.top[metric], ranked.slice(0, 5))}
          {list(t.low[metric], ranked.slice(-5).reverse())}
        </div>
      </div>

      <div className="mt-5 border-t border-[#A5B4FC]/20 pt-4">
        {metric !== "score" && (
          <div className="text-xs text-[#E0E7FF]">
            <span className="w-full max-w-md">
              <span className="block h-2.5 rounded-full" style={{ background: `linear-gradient(90deg, ${RAMP[metric].join(",")})` }} aria-hidden />
              <span className="mt-1 flex justify-between font-mono-data">
                <span>{show(min, metric)}</span>
                <span>{show(isLog(metric) ? Math.round(Math.sqrt(min * max) / 10) * 10 : Math.round((min + max) / 20) * 10, metric)}</span>
                <span>{show(max, metric)}</span>
              </span>
            </span>
          </div>
        )}
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#C7D2FE]">{t.note[metric]} {t.scale} {t.credit}</p>
      </div>
    </div>
  );
}
