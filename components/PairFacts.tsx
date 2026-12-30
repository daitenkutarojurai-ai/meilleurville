// Deux villes côte à côte en chiffres mesurés, sur /comparer/<a>-vs-<b> et sa jumelle /compare/.
// Composant serveur, zéro JS. Aucune note sur 10 ici : que des mesures (Insee, DREES), avec leur
// année. Le loyer reste une estimation de la rédaction et le texte le dit. Une valeur absente
// s'affiche « — », et une ligne vide des deux côtés disparaît.
import { EmojiBadge } from "@/components/EmojiBadge";
import { getHousing } from "@/data/housing";
import type { CitySeed } from "@/data/cities-seed";
import { cityPopulation, populationTrend, INSEE_POP_BASE_YEAR, INSEE_POP_YEAR } from "@/lib/city-population";
import { cityEmploymentMeasure, RP_YEAR, SALARY_YEAR } from "@/lib/city-employment";
import { APL_YEAR, cityHealthcareMeasure } from "@/lib/city-healthcare";
import { formatDistance, haversineKm } from "@/lib/distances";

type Side = Pick<CitySeed, "name" | "slug" | "latitude" | "longitude">;
type Locale = "fr" | "en";

const int = (n: number, l: Locale) => Math.round(n).toLocaleString(l === "fr" ? "fr-FR" : "en-GB");
const dec = (n: number, l: Locale) => n.toFixed(1).replace(".", l === "fr" ? "," : ".");
const pct = (n: number, l: Locale) => (l === "fr" ? `${dec(n, l)} %` : `${dec(n, l)}%`);
const eur = (n: number, l: Locale) => (l === "fr" ? `${int(n, l)} €` : `€${int(n, l)}`);
const signed = (n: number, l: Locale) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${pct(Math.abs(n), l)}`;

/** Description meta d'une paire EN : les chiffres que l'on compare, sans note sur 10. */
export function pairFactsMeta(a: Side, b: Side): string {
  const bits: string[] = [];
  const ha = getHousing(a.slug)?.avgRentT2;
  const hb = getHousing(b.slug)?.avgRentT2;
  if (ha && hb) bits.push(`2-room rent ${eur(ha, "en")} vs ${eur(hb, "en")}`);
  const pa = cityPopulation(a.slug)?.pop2022;
  const pb = cityPopulation(b.slug)?.pop2022;
  if (pa && pb) bits.push(`${int(pa, "en")} vs ${int(pb, "en")} residents`);
  const head = `${a.name} or ${b.name}?`;
  const tail = "Jobs, doctors, transport, safety and schools side by side.";
  return bits.length ? `${head} ${bits.join(", ")}. ${tail}` : `${head} ${tail}`;
}

export function PairFacts({ a, b, locale = "fr" }: { a: Side; b: Side; locale?: Locale }) {
  const fr = locale === "fr";
  const pop = [a, b].map((c) => cityPopulation(c.slug)?.pop2022 ?? null);
  const trend = [a, b].map((c) => populationTrend(c.slug)?.changePct ?? null);
  const job = [a, b].map((c) => cityEmploymentMeasure(c.slug));
  const care = [a, b].map((c) => cityHealthcareMeasure(c.slug)?.apl ?? null);
  const rent = [a, b].map((c) => getHousing(c.slug)?.avgRentT2 ?? null);

  const cell = (v: number | null | undefined, f: (n: number, l: Locale) => string) => (v == null ? null : f(v, locale));
  const rows = [
    { label: fr ? `Habitants (${INSEE_POP_YEAR})` : `Residents (${INSEE_POP_YEAR})`, v: pop.map((x) => cell(x, int)) },
    { label: fr ? `Évolution depuis ${INSEE_POP_BASE_YEAR}` : `Change since ${INSEE_POP_BASE_YEAR}`, v: trend.map((x) => cell(x, signed)) },
    { label: fr ? `Chômage au recensement (${RP_YEAR})` : `Unemployment, census (${RP_YEAR})`, v: job.map((x) => cell(x?.unemployment, pct)) },
    { label: fr ? `Salaire net moyen du privé, emplois sur place (${SALARY_YEAR})` : `Average net private-sector pay, jobs in the city (${SALARY_YEAR})`, v: job.map((x) => cell(x?.salary, eur)) },
    { label: fr ? `Consultations de généraliste accessibles, par an et par habitant (${APL_YEAR})` : `GP visits available per resident per year (${APL_YEAR})`, v: care.map((x) => cell(x, dec)) },
  ].filter((r) => r.v.some((x) => x !== null));
  if (rows.length === 0) return null;

  const km = haversineKm(
    { lat: a.latitude, lon: a.longitude },
    { lat: b.latitude, lon: b.longitude },
  );
  const lines = [
    fr
      ? `${a.name} et ${b.name} sont à ${formatDistance(km)} l'une de l'autre à vol d'oiseau.`
      : `${a.name} and ${b.name} are ${formatDistance(km)} apart as the crow flies.`,
  ];
  if (pop[0] && pop[1]) {
    const [big, small] = pop[0] >= pop[1] ? [a, b] : [b, a];
    const ratio = Math.max(pop[0], pop[1]) / Math.min(pop[0], pop[1]);
    if (ratio >= 1.15) {
      lines.push(
        fr
          ? `${big.name} compte ${dec(ratio, locale)} fois plus d'habitants que ${small.name}.`
          : `${big.name} has ${dec(ratio, locale)} times as many residents as ${small.name}.`,
      );
    } else lines.push(fr ? "Les deux villes ont presque la même taille." : "The two cities are almost the same size.");
  }
  if (rent[0] && rent[1] && rent[0] !== rent[1]) {
    const cheap = rent[0] < rent[1] ? a : b;
    const year = Math.abs(rent[0] - rent[1]) * 12;
    lines.push(
      fr
        ? `D'après nos estimations de loyer, un T2 coûte environ ${eur(year, locale)} de moins par an à ${cheap.name}.`
        : `On our rent estimates, a 2-room flat costs about ${eur(year, locale)} less a year in ${cheap.name}.`,
    );
  }

  return (
    <section id="facts" className="band band-white py-10 sm:py-14 scroll-mt-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <EmojiBadge emoji="📊" tone="indigo" size="sm" />
          <h2 className="text-2xl font-bold sm:text-3xl">
            <span className="gradient-text">{fr ? `${a.name} et ${b.name} en chiffres` : `${a.name} and ${b.name} in figures`}</span>
          </h2>
        </div>
        <p className="mb-6 max-w-3xl text-base text-[var(--text-secondary)]">{lines.join(" ")}</p>
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#C7D2FE] shadow-[0_14px_34px_-24px_rgba(79,70,229,0.6)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#EEF2FF] text-[#4338CA]">
                <th scope="col" className="p-3 text-left font-semibold">{fr ? "Mesure" : "Measure"}</th>
                <th scope="col" className="p-3 text-center font-semibold">{a.name}</th>
                <th scope="col" className="p-3 text-center font-semibold text-[#BE185D]">{b.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.label} className={`border-t border-[#E0E7FF] ${i % 2 ? "bg-[#F8FAFF]" : ""}`}>
                  <th scope="row" className="p-3 text-left font-medium text-[var(--text-primary)]">{r.label}</th>
                  <td className="p-3 text-center font-mono-data font-bold">{r.v[0] ?? "—"}</td>
                  <td className="p-3 text-center font-mono-data font-bold">{r.v[1] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--text-tertiary)]">
          {fr
            ? "Sources : Insee (recensement, base tous salariés) et DREES. Le chômage au recensement est déclaré par les habitants : il est plus haut que le taux publié chaque trimestre."
            : "Sources: INSEE (census, private-sector pay) and DREES (access to GPs). Census unemployment is self-declared, so it runs higher than the quarterly official rate."}
        </p>
      </div>
    </section>
  );
}
