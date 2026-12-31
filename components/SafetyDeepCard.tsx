import Link from "@/components/AppLink";
import { Shield, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  computeSafetyDeep,
  SAFETY_LEVEL_LABEL,
  SAFETY_LEVEL_COLOR,
} from "@/lib/safety-deep";
import type { CitySeed } from "@/data/cities-seed";
import { num1 } from "@/lib/serp-lead";

interface Props {
  city: CitySeed;
  locale?: "fr" | "en";
}

export function SafetyDeepCard({ city, locale = "fr" }: Props) {
  const L = (fr: string, en: string) => (locale === "en" ? en : fr);
  const s = computeSafetyDeep(city);
  const dims: Array<[string, typeof s.property]> = [
    [L("Biens", "Property"), s.property],
    [L("Personnes", "Persons"), s.persons],
    [L("Nuit", "Night"), s.nocturnal],
    ["VFFS", s.vffs],
  ];

  return (
    <Card>
      <Link
        href={locale === "en" ? `/cities/${city.slug}/safety` : `/villes/${city.slug}/securite`}
        className="group block -m-5 p-5 hover:bg-[var(--bg-elevated)]/40 transition-colors"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--text-secondary)]" />
            {L("Sécurité — profil estimé", "Safety — estimated profile")}
          </h3>
          <ArrowRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors" />
        </div>

        {/* Échelle « 10 = bon » (le moteur note 10 = insécurité max ; on inverse
            l'affichage pour rester cohérent avec le reste du site — et avec la
            page /securite vers laquelle cette carte pointe). */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {num1(10 - s.composite, locale)}
            <span className="text-sm font-normal text-[var(--text-tertiary)] ml-0.5">/10</span>
          </span>
          <span className={`text-xs font-bold uppercase ${SAFETY_LEVEL_COLOR[s.level]}`}>
            {SAFETY_LEVEL_LABEL[s.level]}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {dims.map(([label, dim]) => (
            <div key={label} className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] px-2 py-1">
              <span className="text-[var(--text-secondary)]">{label}</span>
              <span className={`font-bold tabular-nums ${SAFETY_LEVEL_COLOR[dim.level]}`}>
                {num1(10 - dim.score, locale)}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[var(--text-tertiary)] leading-tight mt-3">
          {L(
            "10 = ville la plus sûre · estimation communale suivant le découpage SSMSI, pas les faits enregistrés.",
            "10 = safest · commune-level estimate following the SSMSI categories, not recorded crime.",
          )}
        </p>
      </Link>
    </Card>
  );
}
