import Link from "@/components/AppLink";
import { Wind, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { computeAirQuality, AIR_LEVEL_LABEL, AIR_LEVEL_COLOR } from "@/lib/air-quality";
import type { AirLevel } from "@/lib/air-quality";
import type { CitySeed } from "@/data/cities-seed";
import { num1 } from "@/lib/serp-lead";

interface Props {
  city: CitySeed;
  locale?: "fr" | "en";
}

export function AirQualityCard({ city, locale = "fr" }: Props) {
  const L = (fr: string, en: string) => (locale === "en" ? en : fr);
  const a = computeAirQuality(city);
  const AIR_LEVEL_LABEL_EN: Record<AirLevel, string> = {
    faible: "Low",
    modere: "Moderate",
    eleve: "High",
    fort: "Severe",
  };
  const dims: Array<[string, typeof a.no2]> = [
    ["NO2", a.no2],
    ["PM2.5", a.pm25],
    ["Ozone", a.ozone],
    [L("Pollens", "Pollen"), a.pollen],
  ];

  return (
    <Card>
      <Link
        href={locale === "en" ? `/cities/${city.slug}/air-quality` : `/villes/${city.slug}/air`}
        className="group block -m-5 p-5 hover:bg-[var(--bg-elevated)]/40 transition-colors"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Wind className="h-4 w-4 text-[var(--text-secondary)]" />
            {locale === "en" ? "Air quality" : <>Qualité de l&apos;air</>}
          </h3>
          <ArrowRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors" />
        </div>

        {/* Carte nommée « Qualité de l'air » : le score suit ce nom (10 = bon).
            Le moteur mesure la pollution (10 = pire), on inverse à l'affichage —
            comme la page /air et sa version EN. */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {num1(10 - a.composite, locale)}
            <span className="text-sm font-normal text-[var(--text-tertiary)] ml-0.5">/10</span>
          </span>
          <span className={`text-xs font-bold uppercase ${AIR_LEVEL_COLOR[a.level]}`}>
            {locale === "en" ? AIR_LEVEL_LABEL_EN[a.level] : AIR_LEVEL_LABEL[a.level]}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {dims.map(([label, dim]) => (
            <div key={label} className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] px-2 py-1">
              <span className="text-[var(--text-secondary)]">{label}</span>
              <span className={`font-bold tabular-nums ${AIR_LEVEL_COLOR[dim.level]}`}>
                {num1(10 - dim.score, locale)}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[var(--text-tertiary)] leading-tight mt-3">
          {a.measuredCount === 3
            ? L(
                "10 = air le plus pur · NO2, PM2.5 et ozone mesurés en station de fond, pollens estimés.",
                "10 = cleanest air · NO₂, PM2.5 and ozone measured at a background station, pollen estimated.",
              )
            : a.measuredCount > 0
              ? L(
                  "10 = air le plus pur · en partie mesuré en station de fond, le reste estimé (modèle communal).",
                  "10 = cleanest air · partly measured at a background station, the rest estimated (commune-level model).",
                )
              : L(
                  "10 = air le plus pur · estimation communale calée sur les repères ATMO / CITEPA / RNSA, pas une mesure en station — relevés horaires sur atmo-france.org.",
                  "10 = cleanest air · commune-level estimate keyed to the ATMO / CITEPA / RNSA frameworks, not a station reading — hourly data on atmo-france.org.",
                )}
        </p>
      </Link>
    </Card>
  );
}
