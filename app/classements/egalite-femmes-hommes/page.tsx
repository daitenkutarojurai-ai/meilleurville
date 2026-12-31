import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ShareLinks } from "@/components/ShareLinks";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { clampMeta } from "@/lib/brand";
import { dec, int, median, pct, points } from "@/lib/articles/format";
import { EQUALITY_PATH, EQUALITY_RELEASE_AT, isEqualityReleased } from "@/lib/fr-index-policy";
import {
  EMPLOYMENT_ATYPICAL,
  EQUALITY_FAMILIES,
  EQUALITY_MAYORS,
  EQUALITY_RANKED as rows,
  EQUALITY_SOURCES,
  EQUALITY_UNRANKED as unranked,
  EQUALITY_WEIGHTS,
  MATERNITY_FULL_KM,
  MATERNITY_ZERO_KM,
  type EqualityRow,
} from "@/lib/gender-equality";

export const dynamic = "force-static";

const N = rows.length;
const RELEASED = isEqualityReleased();
const TITLE = "Égalité femmes-hommes : le classement 2027 des villes";
const DESCRIPTION = clampMeta(
  `Emploi, salaire, élues, accueil des jeunes enfants, maternité : ${N} villes notées sur l'égalité entre les femmes et les hommes, avec des données publiques.`,
);
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Français seulement : canonical nu, aucun hreflang. Hors index jusqu'à la sortie (lib/fr-index-policy.ts).
  alternates: { canonical: EQUALITY_PATH },
  robots: RELEASED ? undefined : { index: false, follow: true },
  openGraph: { images: ["/opengraph-image"], title: TITLE, description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const breadcrumb = breadcrumbJsonLd([
  { name: "Accueil", path: "/" },
  { name: "Classements", path: "/classements" },
  { name: "Égalité femmes-hommes", path: EQUALITY_PATH },
]);

const H2 = "text-2xl font-bold tracking-tight gradient-text sm:text-3xl";
const LINK = "font-semibold text-[var(--accent)] hover:underline";
const TH = "px-3 py-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]";
const TD = "whitespace-nowrap px-3 py-2 text-sm tabular-nums";

const famWeight = (id: string) =>
  EQUALITY_FAMILIES.find((f) => f.id === id)!.keys.reduce((a, k) => a + EQUALITY_WEIGHTS[k], 0);
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${dec(Math.abs(n))}`;
const releaseDate = new Date(EQUALITY_RELEASE_AT).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

const top = rows.slice(0, 30);
const bottom = rows.slice(-10);
const BIG = 200_000;
const big = rows.filter((r) => (r.city.population ?? 0) >= BIG);
const first = rows.filter((r) => r.rank === 1);
const medEmp = median(rows.map((r) => r.empGap));
const medPt = median(rows.map((r) => r.ptGap));
const medPay = median(rows.map((r) => r.raw.payGap));
const withMaternity = rows.filter((r) => (r.raw.matIn ?? 0) > 0).length;
const farMaternity = rows.filter((r) => r.raw.matKm > 20).length;
const womenAhead = rows.filter((r) => r.empGap < 0).length;
const sexViol = rows.flatMap((r) => (r.raw.sexViol == null ? [] : [r.raw.sexViol]));
const noVp = rows.filter((r) => r.scores.vicePresidents == null).length;
const reasons = (() => {
  const map = new Map<string, string[]>();
  for (const u of unranked) map.set(u.reason, [...(map.get(u.reason) ?? []), u.city.name]);
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
})();

function Table({ list, caption }: { list: readonly EqualityRow[]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-white shadow-sm">
      <table className="w-full min-w-[860px] text-left">
        <caption className="px-3 pt-3 text-left text-sm font-semibold text-[var(--text-primary)]">{caption}</caption>
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th scope="col" className={TH}>Rang</th>
            <th scope="col" className={TH}>Ville</th>
            <th scope="col" className={`${TH} text-right`}>Note</th>
            <th scope="col" className={`${TH} text-right`}>Emploi</th>
            <th scope="col" className={`${TH} text-right`}>Temps partiel</th>
            <th scope="col" className={`${TH} text-right`}>Salaire</th>
            <th scope="col" className={TH}>Maire</th>
            <th scope="col" className={`${TH} text-right`}>Vice-présidentes</th>
            <th scope="col" className={`${TH} text-right`}>Accueil 0-3 ans</th>
            <th scope="col" className={`${TH} text-right`}>Maternité</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.city.slug} className="border-b border-[var(--border)]/60 last:border-0">
              <td className={`${TD} text-[var(--text-secondary)]`}>{r.rank}</td>
              <td className={`${TD} font-semibold`}>
                <Link href={`/villes/${r.city.slug}`} className="text-[var(--accent)] hover:underline">
                  {r.city.name}
                </Link>
              </td>
              <td className={`${TD} text-right font-bold text-[var(--text-primary)]`}>{dec(r.total)}</td>
              <td className={`${TD} text-right`}>{signed(-r.empGap)} pt</td>
              <td className={`${TD} text-right`}>{signed(r.ptGap)} pt</td>
              <td className={`${TD} text-right`}>{signed(-r.raw.payGap)} %</td>
              <td className={TD}>{r.raw.mayor === "F" ? "Femme" : "Homme"}</td>
              <td className={`${TD} text-right`}>{r.raw.vpWomen == null ? "n. c." : pct(r.raw.vpWomen)}</td>
              <td className={`${TD} text-right`}>{int(r.raw.childcare)}</td>
              <td className={`${TD} text-right`}>{r.raw.matKm < 1 ? "sur place" : `${int(r.raw.matKm)} km`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function EgaliteFemmesHommesPage() {
  return (
    <main id="main-content" className="min-h-screen relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: TITLE,
            numberOfItems: N,
            itemListElement: rows.slice(0, 10).map((r) => ({
              "@type": "ListItem",
              position: r.rank,
              name: r.city.name,
              url: `${BASE_URL}/villes/${r.city.slug}`,
            })),
          }),
        }}
      />
      <AmbientBackground />
      <Navbar />

      <section className="relative bg-aurora pb-10 pt-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Classements", href: "/classements" }, { label: "Égalité femmes-hommes" }]} />
          {!RELEASED && (
            <p className="mt-4 rounded-xl border border-[#DB2777]/30 bg-white/90 px-4 py-3 text-sm text-[var(--text-primary)]">
              <strong>Version de travail.</strong> Ce classement sortira le {releaseDate}. Il est en ligne pour être relu : une erreur,
              une source que nous avons manquée ?{" "}
              <Link href="/contact?topic=erreur" className={LINK}>
                Écrivez-nous
              </Link>
              .
            </p>
          )}
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#DB2777]">Classement 2027 · {N} villes</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Égalité entre les femmes et les hommes : <span className="gradient-text">le classement des villes</span>
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-[var(--text-secondary)]">
            Où les femmes travaillent-elles autant que les hommes, pour un salaire proche, avec des élues aux commandes, une place
            d&apos;accueil pour les enfants et une maternité à côté ? Nous avons noté {N} villes sur huit chiffres publics.{" "}
            {first.length === 1 ? (
              <>
                <Link href={`/villes/${first[0].city.slug}`} className={LINK}>
                  {first[0].city.name}
                </Link>{" "}
                arrive en tête avec {dec(first[0].total)}/10.
              </>
            ) : (
              <>{first.length} villes sont en tête, à {dec(first[0].total)}/10.</>
            )}
          </p>
          <div className="mt-5">
            <ShareLinks path={EQUALITY_PATH} text={TITLE} />
          </div>
        </div>
      </section>

      <section className="band band-pink py-10">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { value: points(medEmp), label: "de taux d'emploi en moins pour les femmes, dans la ville médiane" },
            { value: pct(medPay), label: "de salaire horaire en moins pour les femmes, dans la ville médiane" },
            { value: `${EQUALITY_MAYORS.women} sur ${EQUALITY_MAYORS.known}`, label: `villes du site dirigées par une femme, soit ${pct((EQUALITY_MAYORS.women / EQUALITY_MAYORS.known) * 100)}` },
            { value: `${farMaternity}`, label: `villes classées à plus de 20 km d'une maternité (${withMaternity} en ont une sur place)` },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-sm">
              <p className="text-3xl font-bold gradient-text">{s.value}</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="band band-white py-10">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
          <h2 id="classement" className={`${H2} scroll-mt-24`}>Les 30 villes les mieux notées</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Lecture : « Emploi −1,6 pt » veut dire que le taux d&apos;emploi des femmes est 1,6 point sous celui des hommes. « Temps
            partiel +10 pt » : la part de salariées à temps partiel dépasse de 10 points celle des hommes. « Salaire −5 % » : les
            femmes gagnent 5 % de moins par heure. « Accueil » : places pour 100 enfants de moins de 3 ans.
          </p>
          <Table list={top} caption={`Rangs 1 à ${top[top.length - 1].rank} sur ${N} villes`} />
          <h2 id="grandes-villes" className={`${H2} scroll-mt-24 pt-4`}>Les grandes villes</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Aucune ville de plus de {int(BIG)} habitants n&apos;est dans les 30 premières
            {big[0] ? <> : la mieux placée, {big[0].city.name}, est {big[0].rank}e</> : null}. Les grandes villes ont les crèches et les
            maternités, mais ce sont aussi celles où l&apos;écart de salaire est le plus large.
          </p>
          <Table list={big} caption={`Les ${big.length} villes de plus de ${int(BIG)} habitants`} />
          <h2 id="fin-de-classement" className={`${H2} scroll-mt-24 pt-4`}>Les 10 dernières</h2>
          <Table list={bottom} caption={`Rangs ${bottom[0].rank} à ${bottom[bottom.length - 1].rank}`} />
          <details className="rounded-2xl border border-[var(--border)] bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">Voir les {N} villes classées</summary>
            <ol className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((r) => (
                <li key={r.city.slug} className="flex justify-between gap-2 border-b border-[var(--border)]/40 py-1">
                  <span>
                    <span className="mr-2 text-[var(--text-secondary)]">{r.rank}.</span>
                    <Link href={`/villes/${r.city.slug}`} className="text-[var(--accent)] hover:underline">
                      {r.city.name}
                    </Link>
                  </span>
                  <span className="font-semibold tabular-nums">{dec(r.total)}</span>
                </li>
              ))}
            </ol>
          </details>
        </div>
      </section>

      <section className="band band-lilac py-10">
        <div className="mx-auto max-w-3xl space-y-4 px-4 text-[var(--text-primary)] sm:px-6">
          <h2 id="methode" className={`${H2} scroll-mt-24`}>Comment la note est calculée</h2>
          <p>
            Quatre familles de critères, huit chiffres, tous publics et calculés de la même façon pour chaque ville. Pour chaque
            chiffre, une ville reçoit une note sur 10 selon sa place parmi les {N} villes classées : la ville médiane a 5.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Emploi ({famWeight("emploi")} %).</strong> L&apos;écart de taux d&apos;emploi entre les hommes et les femmes de 15 à
              64 ans ({EQUALITY_WEIGHTS.employment} %), et l&apos;écart de temps partiel parmi les salariés ({EQUALITY_WEIGHTS.partTime} %).
              Dans la ville médiane, les femmes ont {points(medEmp)} de taux d&apos;emploi en moins et {points(medPt)} de temps
              partiel en plus.
            </li>
            <li>
              <strong>Salaire ({famWeight("salaire")} %).</strong> L&apos;écart de salaire net par heure entre les habitantes et les
              habitants salariés. Attention : il ne compare pas deux personnes au même poste. Il compare toutes les
              salariées et tous les salariés qui habitent la ville, quel que soit leur métier, et il est plus large dans les villes riches.
            </li>
            <li>
              <strong>Pouvoir local ({famWeight("pouvoir")} %).</strong> Une femme maire ({EQUALITY_WEIGHTS.mayor} %), une première
              adjointe ({EQUALITY_WEIGHTS.deputy} %) et la part de femmes parmi les vice-présidents de l&apos;intercommunalité
              ({EQUALITY_WEIGHTS.vicePresidents} %, sans bonus au-delà de la parité). Le conseil municipal ne compte pas : la loi
              impose déjà des listes paritaires.
            </li>
            <li>
              <strong>Services ({famWeight("services")} %).</strong> Les places d&apos;accueil pour 100 enfants de moins de 3 ans
              ({EQUALITY_WEIGHTS.childcare} %) et la distance à la maternité la plus proche ({EQUALITY_WEIGHTS.maternity} %) : 10 jusqu&apos;à{" "}
              {MATERNITY_FULL_KM} km, 0 à partir de {MATERNITY_ZERO_KM} km.
            </li>
          </ul>
          <p>
            Un écart en faveur des femmes ne rapporte pas plus qu&apos;une égalité : dans {womenAhead} villes classées, le taux
            d&apos;emploi des femmes dépasse celui des hommes, et elles ont simplement la meilleure note sur ce critère.
            {noVp > 0 ? ` Pour ${noVp} villes, la part de vice-présidentes n'est pas connue (« n. c. ») : leur note est calculée sur les sept autres chiffres.` : ""}
          </p>
          <h3 className="pt-2 text-lg font-bold">Ce que la note ne contient pas</h3>
          <p>
            <strong>Les violences.</strong> La police et la gendarmerie publient les violences sexuelles enregistrées par commune
            {sexViol.length > 0 ? <> ({dec(median(sexViol), 2)} fait pour 1 000 habitants par an dans la ville médiane, moyenne 2023-2025)</> : null}.
            Nous ne les notons pas : ce chiffre compte les plaintes, pas les faits. Une ville où les victimes portent plainte plus
            facilement aurait une plus mauvaise note. Les condamnations, elles, ne sont pas publiées par ville.
          </p>
          <p>
            <strong>Les noms de rues, l&apos;entrepreneuriat, le harcèlement de rue.</strong> Nous n&apos;avons pas trouvé de source
            publique fiable pour chaque ville. Si vous en connaissez une,{" "}
            <Link href="/contact?topic=suggestion" className={LINK}>
              dites-le-nous
            </Link>
            .
          </p>
          <h3 className="pt-2 text-lg font-bold">Les {unranked.length} villes non classées</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {reasons.map(([reason, names]) => (
              <li key={reason}>
                <strong>{names.length}</strong> : {reason}
                {names.length <= 8 ? ` (${names.join(", ")})` : ""}.
              </li>
            ))}
          </ul>
          <p className="text-sm text-[var(--text-secondary)]">
            « Écart d&apos;emploi atypique » : le taux d&apos;emploi des femmes dépasse celui des hommes de plus de{" "}
            {dec(EMPLOYMENT_ATYPICAL)} points. C&apos;est souvent le signe d&apos;une prison comptée dans la population de la commune, et
            le chiffre ne dit alors rien de l&apos;égalité.
          </p>
          <h3 className="pt-2 text-lg font-bold">Sources</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {EQUALITY_SOURCES.map((s) => (
              <li key={s.href}>
                <a href={s.href} className={LINK} rel="noopener noreferrer" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-[var(--text-secondary)]">
            Ce classement porte sur les villes du site, pas sur toutes les communes. Il est né de la suggestion d&apos;une lectrice.
            Voir aussi{" "}
            <Link href="/methode" className={LINK}>
              notre méthode générale
            </Link>{" "}
            et{" "}
            <Link href="/classements" className={LINK}>
              tous les classements
            </Link>
            .
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
