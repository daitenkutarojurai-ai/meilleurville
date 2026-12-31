import Link from "@/components/AppLink";
import { Briefcase, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { computeEmploymentMarket, JOB_LEVEL_LABEL, JOB_LEVEL_COLOR, type JobLevel } from "@/lib/employment-market";
import type { CitySeed } from "@/data/cities-seed";
import { num1 } from "@/lib/serp-lead";

const JOB_LEVEL_LABEL_EN: Record<JobLevel, string> = {
  facile: "Easy",
  actif: "Active",
  tendu: "Tight",
  sinistre: "Depressed",
};

interface Props {
  city: CitySeed;
  locale?: "fr" | "en";
}

export function EmploymentCard({ city, locale = "fr" }: Props) {
  const L = (fr: string, en: string) => (locale === "en" ? en : fr);
  const e = computeEmploymentMarket(city);
  const dims: Array<[string, typeof e.unemployment]> = [
    [L("Chômage", "Unemployment"), e.unemployment],
    [L("Dynamisme", "Momentum"), e.dynamism],
    [L("Mix", "Sector mix"), e.sectorMix],
    [L("Salaires", "Wages"), e.salary],
  ];
  const levelLabel = locale === "en" ? JOB_LEVEL_LABEL_EN : JOB_LEVEL_LABEL;

  return (
    <Card>
      <Link
        href={locale === "en" ? `/cities/${city.slug}/employment` : `/villes/${city.slug}/emploi`}
        className="group block -m-5 p-5 hover:bg-[var(--bg-elevated)]/40 transition-colors"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[var(--text-secondary)]" />
            {L("Marché du travail", "Job market")}
          </h3>
          <ArrowRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors" />
        </div>

        {/* Échelle « 10 = bon » (le moteur interne note 10 = marché tendu ;
            on inverse pour l'affichage, cohérent avec le reste du site). */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {num1(10 - e.composite, locale)}
            <span className="text-sm font-normal text-[var(--text-tertiary)] ml-0.5">/10</span>
          </span>
          <span className={`text-xs font-bold uppercase ${JOB_LEVEL_COLOR[e.level]}`}>
            {levelLabel[e.level]}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {dims.map(([label, dim]) => (
            <div key={label} className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] px-2 py-1">
              <span className="text-[var(--text-secondary)]">{label}</span>
              <span className={`font-bold tabular-nums ${JOB_LEVEL_COLOR[dim.level]}`}>
                {num1(10 - dim.score, locale)}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[var(--text-tertiary)] leading-tight mt-3">
          {e.measured
            ? L(
                "10 = marché du travail dynamique · chômage, emploi et salaires mesurés (Insee) ; mix sectoriel estimé.",
                "10 = thriving job market · unemployment, jobs and pay measured (INSEE); sector mix estimated.",
              )
            : L(
                "10 = marché du travail dynamique · estimation départementale calée sur les repères INSEE / DARES / SIRENE, pas le taux publié pour la commune.",
                "10 = thriving job market · departmental estimate calibrated against INSEE / DARES / SIRENE reference figures, not a published rate for this town.",
              )}
        </p>
      </Link>
    </Card>
  );
}
