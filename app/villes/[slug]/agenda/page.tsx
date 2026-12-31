import { Metadata } from "next";
import { cityPageShareImage } from "@/lib/city-images";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { CITIES_SEED } from "@/data/cities-seed";
import { cityAgenda } from "@/lib/city-agenda";
import { cityEventsJsonLd } from "@/lib/city-events";
import { cityAgendaView, type CityAgendaView } from "@/lib/city-agenda-feed";
import { cityNews, cityNewsRefreshedAt, newsDateLabel, newsMonthLabel, type CityNewsEntry } from "@/lib/city-news";
import { atCity, ofCity } from "@/lib/place-prep";
import { fitTitle, clampMeta } from "@/lib/brand";
import { CityEvents } from "@/components/CityEvents";
import { AgendaFeed, AgendaSourceLine } from "@/components/AgendaFeed";
import { ExternalAnchor } from "@/components/ExternalAnchor";
import { ReportCTA } from "@/components/ReportCTA";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CalendarDays, ArrowLeft } from "lucide-react";
import Link from "@/components/AppLink";
import { cityAlternates } from "@/lib/i18n";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

/**
 * Actualités officielles à montrer : chaque arrêté de catastrophe naturelle,
 * puis un seul chiffre par registre, celui du dernier mois COMPLET. Le relevé du
 * 23 décembre ne porte que trois semaines de décembre : publier ce chiffre comme
 * celui du mois ferait croire à une chute.
 */
function officialNews(slug: string): CityNewsEntry[] {
  const month = cityNewsRefreshedAt(slug)?.slice(0, 7) ?? "";
  const kinds = new Set<string>();
  return cityNews(slug, { limit: 99 })
    .filter((n) => {
      if (n.kind === "catnat") return true;
      if (n.date.slice(0, 7) >= month || kinds.has(n.kind)) return false;
      kinds.add(n.kind);
      return true;
    })
    .slice(0, 5);
}

/** Trois titres d'événements pour la description : ce que la page montre, pas
 *  une promesse générique. Les plus en vue d'abord, un par tête d'affiche. */
function topTitles(view: CityAgendaView): string {
  const short = (t: string) => t.split(/ · | : /)[0];
  const titles = [
    ...view.own.map((e) => short(e.title)),
    ...[...view.feed].sort((a, b) => b.score - a.score).map((e) => short(e.title)),
  ];
  return [...new Set(titles)].filter((t) => t.length <= 28).slice(0, 3).join(", ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const view = cityAgendaView(slug, city.name);
  // Titre « agenda et actualités » seulement là où la page les montre : même
  // critère que l'index (`isAgendaIndexable`).
  if (view.indexable) {
    const at = atCity(city.name);
    const n = view.own.length + view.feed.length;
    const top = topTitles(view);
    const description = clampMeta(
      `${n} sorties à venir ${at}${top ? `, dont ${top}` : ""}, avec dates et lieux${officialNews(slug).length ? ", et les actualités officielles de la ville" : ""}.`,
    );
    return {
      title: fitTitle(`Agenda et actualités ${at} · concerts, sorties`, 60),
      description,
      alternates: cityAlternates("agenda", slug),
      openGraph: {
        images: [cityPageShareImage(city.slug, city.name)],
        title: `Agenda et actualités ${at}`,
        description,
      },
    };
  }
  return {
    title: `Agenda culturel & saisonnier de ${city.name} 2027`,
    description: `Que faire à ${city.name} mois par mois : festivals, marchés, événements nationaux et régionaux, meilleures saisons pour visiter. Calendrier 2027 indicatif.`,
    alternates: cityAlternates("agenda", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Agenda ${city.name} · que faire mois par mois`,
      description: `Calendrier 2027 indicatif de ${city.name} — événements, marchés, saisons.`,
    },
  };
}

// Familles indigo / rose / cyan / ciel uniquement : vert, ambre et violet sont
// réservés aux paliers de score (identité « Couleurs »).
const CATEGORY_COLOR: Record<string, string> = {
  national: "bg-[var(--band-indigo)] text-[#4338CA]",
  regional: "bg-[var(--band-pink)] text-[#BE185D]",
  saisonnier: "bg-[var(--band-aqua)] text-[#0E7490]",
  local: "bg-[var(--band-sky)] text-[#0369A1]",
};

// Tuiles de mois en rotation (extrémités ≥ 4,5:1 sur texte blanc).
const MONTH_TILES = ["grad-head-0", "grad-head-5", "grad-head-4"] as const;

const CATEGORY_LABEL: Record<string, string> = {
  national: "National",
  regional: "Régional",
  saisonnier: "Saisonnier",
  local: "Local",
};

export default async function AgendaPage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();

  const agenda = cityAgenda(city);
  const view = cityAgendaView(city.slug, city.name);
  const events = view.own;
  // Seulement sur les pages qui annoncent des « actualités » dans leur titre.
  const news = view.indexable ? officialNews(city.slug) : [];
  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${city.slug}` },
    { name: "Agenda", path: `/villes/${city.slug}/agenda` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      {events.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdScript(cityEventsJsonLd(events, city.name, "fr"))}
        />
      )}
      <main id="main-content" className="min-h-screen bg-[var(--bg-canvas)]">
        <Navbar />
        <section className="relative overflow-hidden bg-aurora py-12">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Breadcrumbs
              items={[
                { label: "Villes", href: "/villes" },
                { label: city.name, href: `/villes/${city.slug}` },
                { label: "Agenda" },
              ]}
            />
            <div className="mt-6 flex items-center gap-3">
              <div className="grad-head-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-[0_10px_24px_-10px_rgba(79,70,229,0.7)]">
                <CalendarDays className="h-7 w-7" aria-hidden />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight gradient-text">
                  {view.indexable
                    ? `Agenda et actualités ${atCity(city.name)}`
                    : `Agenda culturel & saisonnier — ${city.name}`}
                </h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {view.indexable
                    ? `Les sorties datées des semaines à venir${news.length ? `, puis les dernières actualités officielles ${ofCity(city.name)}` : ""}.`
                    : "Calendrier 2027 indicatif. Toujours vérifier les dates exactes sur le site de la mairie ou de l'office de tourisme."}
                </p>
              </div>
            </div>
            <ReportCTA variant="inline" className="mt-5" kinds={["evenement"]} cityName={city.name} />
          </div>
        </section>

        {/* « À venir » (datés, sourcés) en bande ciel */}
        <section className="band band-sky py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <CityEvents
              events={events}
              cityName={city.name}
              locale="fr"
              feed={
                view.feed.length > 0 ? (
                  <div className="mt-6">
                    {events.length > 0 && (
                      <p className="mb-3 text-lg font-bold text-[var(--text-primary)]">Aussi à l&apos;agenda</p>
                    )}
                    <AgendaFeed events={view.feed} />
                    <AgendaSourceLine on={view.refreshedAt} className="mt-3" />
                  </div>
                ) : undefined
              }
            />
          </div>
        </section>

        {/* Actualités officielles en bande rose, villes à l'agenda fourni */}
        {news.length > 0 && (
          <section className="band band-pink py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <h2 className="text-2xl font-bold tracking-tight gradient-text">
                Dernières actualités {ofCity(city.name)}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Des faits datés lus dans les registres publics. Aucun article de presse n&apos;est repris ici.
              </p>
              <ol className="mt-4 divide-y divide-[var(--border)] rounded-2xl bg-white px-5 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
                {news.map((n) => (
                  <li key={`${n.kind}-${n.date}-${n.title}`} className="py-3">
                    <p className="text-xs font-semibold text-[var(--accent)] first-letter:uppercase">
                      {n.kind === "catnat" ? newsDateLabel(n.date, "fr") : newsMonthLabel(n.date, "fr")}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--text-primary)]">{n.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                      Source :{" "}
                      <ExternalAnchor href={n.sourceUrl} target="_blank" rel="nofollow noopener" className="underline">
                        {n.source}
                      </ExternalAnchor>
                    </p>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm">
                <Link href="/actualites" className="font-semibold text-[var(--accent)] hover:underline">
                  Toute l&apos;actualité des villes : sorties, politique, catastrophes naturelles
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* Mois par mois (indicatif) en bande indigo */}
        <section className="band band-indigo py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="mb-4 text-2xl font-bold tracking-tight gradient-text">
              Au fil de l&apos;année
            </h2>
            {view.indexable && (
              <p className="-mt-2 mb-4 text-sm text-[var(--text-secondary)]">
                Calendrier 2027 indicatif : vérifiez les dates exactes auprès de la mairie ou de l&apos;office de tourisme.
              </p>
            )}
            <ol className="space-y-4">
              {agenda.map((item, i) => (
                <li
                  key={i}
                  className="rounded-2xl bg-white p-5 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <div className={`${MONTH_TILES[i % MONTH_TILES.length]} shrink-0 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide`}>
                      {item.monthLabel}
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${CATEGORY_COLOR[item.category]}`}
                    >
                      {CATEGORY_LABEL[item.category]}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[var(--text-secondary)] leading-relaxed">
                    {item.body}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-tertiary)]">
                    Source : {item.source}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Méthode, renvois et discussion en bande blanche */}
        <section className="band band-white py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
              Le calendrier mois par mois combine événements nationaux confirmés (loi française pour le 14 juillet, Journées du patrimoine), événements régionaux structurels (Cannes, Avignon, Lorient, marchés de Noël alsaciens) et indicateurs saisonniers dérivés du climat moyen de la ville. Ses dates sont indicatives : vérifiez-les auprès des organisateurs.
            </p>

            {/* Cet agenda dit ce qui se passe *ici* mois par mois. Il ne dit
                pas où la programmation est assez dense pour qu'on choisisse sa
                ville dessus — c'est l'objet du profil culture, qui n'était lié
                depuis aucune page du site avant le 2026-09-20. */}
            <p className="mt-4 text-xs text-[var(--text-tertiary)] leading-relaxed">
              Un agenda répond à « quand venir à {city.name}{" "}». Si la question est
              plutôt « où s&apos;installer pour avoir quelque chose à voir toute
              l&apos;année », le profil{" "}
              <Link
                href="/pour-qui/amateurs-de-culture"
                className="underline hover:text-[var(--accent)]"
              >
                villes où il y a quelque chose à voir toute l&apos;année
              </Link>{" "}
              classe les villes françaises sur la densité d&apos;équipements et de
              patrimoine plutôt que sur un calendrier, avec la même réserve
              qu&apos;ici : une saison se vérifie chez l&apos;organisateur.
            </p>

            <div className="mt-8">
              <Link
                href={`/villes/${city.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--band-indigo)] px-4 py-2 text-sm font-semibold text-[#4338CA] transition-colors hover:bg-[#DCD7FF]"
              >
                <ArrowLeft className="h-4 w-4" /> Retour à la fiche {city.name}
              </Link>
            </div>

            <DiscussionCTA citySlug={city.slug} cityName={city.name} />
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
