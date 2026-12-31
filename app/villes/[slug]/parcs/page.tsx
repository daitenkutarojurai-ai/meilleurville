import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { MapPin, Navigation } from "lucide-react";
import { mapsPlaceUrl, mapsDirectionsUrl } from "@/lib/maps-link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { CityPhotoBand } from "@/components/CityPhoto";
import { cityPageShareImage, cityPhoto } from "@/lib/city-images";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { Footer } from "@/components/Footer";
import { EmojiBadge } from "@/components/EmojiBadge";
import { CITIES_SEED } from "@/data/cities-seed";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { clampMeta, fitTitle } from "@/lib/brand";
import { cityAlternates } from "@/lib/i18n";
import {
  cityParks,
  hasParksData,
  sortedParks,
  areaLabel,
  kindLabel,
  parkDistanceKm,
  nearbyCityParks,
  OSM_CREDIT,
  OSM_LICENSE_URL,
  PARKS_CITY_COUNT,
  type Park,
} from "@/lib/city-parks";
import { fr1 } from "@/lib/serp-lead";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

/**
 * SSG only over cities whose OSM crawl has landed in data/city-parks.json.
 * Cities without data emit no route — a fabricated "aucun parc" page for the
 * other 530 slugs would be noise to index (roadmap F59). As the crawl advances
 * batch by batch, new slugs pop into the build automatically.
 */
export function generateStaticParams() {
  return CITIES_SEED.filter((c) => hasParksData(c.slug)).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  const data = cityParks(slug);
  if (!city || !data) return {};
  const top = sortedParks(data)[0];
  const count = data.parks.length;
  return {
    title: fitTitle(`Parcs & espaces verts à ${city.name} · ${count} parcs référencés`),
    description: clampMeta(`Les ${count} parcs et jardins publics de ${city.name} triés par superficie${top ? `, à commencer par ${top.name} (${areaLabel(top)})` : ""}. Aire de jeux, accessibilité, point d'eau — les critères qui décident un samedi matin. Données OpenStreetMap.`),
    alternates: cityAlternates("parcs", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Parcs de ${city.name}`,
      description: `${count} parcs et jardins publics référencés sur OpenStreetMap`,
    },
  };
}

function walkMinutes(distanceKm: number | null): string | null {
  if (distanceKm == null) return null;
  const mins = Math.round((distanceKm / 5) * 60);
  if (mins < 5) return "≈ 5 min à pied";
  if (mins <= 60) return `≈ ${mins} min à pied`;
  return `≈ ${fr1(distanceKm)} km du centre`;
}

function amenitiesLine(p: Park): string {
  const bits: string[] = [];
  if (p.playground) bits.push("aire de jeux");
  if (p.wheelchair === true) bits.push("accessible poussette/PMR");
  if (p.drinkingWater) bits.push("point d'eau");
  if (p.toilets) bits.push("toilettes");
  if (p.dog === true) bits.push("chiens acceptés");
  return bits.join(" · ");
}

function osmUrl(osmId: string): string {
  const type = osmId[0] === "w" ? "way" : osmId[0] === "r" ? "relation" : "node";
  const id = osmId.slice(1);
  return `https://www.openstreetmap.org/${type}/${id}`;
}

export default async function ParcsPage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();
  const data = cityParks(slug);
  if (!data) notFound();
  const parks = sortedParks(data);
  const photo = cityPhoto(city.slug);
  const nearby = nearbyCityParks(city, { maxDistanceKm: 30, limit: 6 });

  const withPlayground = parks.filter((p) => p.playground).length;
  const totalHa = parks.reduce((s, p) => s + p.areaM2, 0) / 10_000;
  const biggest = parks[0] ?? null;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Parcs de ${city.name}`,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: parks.length,
    itemListElement: parks.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Park",
        name: p.name,
        geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng },
        isAccessibleForFree: true,
        publicAccess: true,
        sameAs: osmUrl(p.osmId),
      },
    })),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${slug}` },
    { name: "Parcs", path: `/villes/${slug}/parcs` },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mb-5">
            <Link href="/villes" className="hover:text-[var(--text-secondary)]">Villes</Link>
            <span>/</span>
            <Link href={`/villes/${slug}`} className="hover:text-[var(--text-secondary)]">{city.name}</Link>
            <span>/</span>
            <span className="text-[var(--text-secondary)]">Parcs</span>
          </nav>
          <p className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold mb-2">
            🌳 Parcs & espaces verts
          </p>
          <div className="flex items-center gap-3 mb-3">
            <EmojiBadge emoji="🌳" tone="aqua" />
            <h1 className="text-4xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.05]">
              Parcs de{" "}
              <span className="font-display gradient-text-anim italic">{city.name}</span>
            </h1>
          </div>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl leading-relaxed">
            {parks.length === 0 ? (
              <>Aucun parc nommé n&apos;est référencé sur OpenStreetMap pour cette commune — vous en connaissez un&nbsp;? <a href="https://www.openstreetmap.org/edit" className="text-[var(--accent)] hover:underline">Ajoutez-le sur OSM</a>, il apparaîtra ici à la prochaine mise à jour.</>
            ) : (
              <>{parks.length} parc{parks.length > 1 ? "s" : ""} et jardin{parks.length > 1 ? "s" : ""} publics{parks.length > 1 ? " sont" : " est"} référencé{parks.length > 1 ? "s" : ""} sur OpenStreetMap, du plus grand au plus petit. Ce qui décide un samedi matin : aire de jeux, ombre, poussette, chien.</>
            )}
          </p>
        </div>

        {photo && (
          <CityPhotoBand photo={photo} cityName={city.name} className="mt-8" />
        )}
      </section>

      {parks.length > 0 && (
        <>
          {/* Chiffres clés — bande indigo */}
          <section className="band band-indigo py-10">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
                  <div className="text-xs font-semibold text-[#4338CA] mb-1">🌳 Parcs référencés</div>
                  <div className="text-2xl font-black font-mono-data text-[var(--text-primary)]">
                    {parks.length}
                  </div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
                  <div className="text-xs font-semibold text-[#4338CA] mb-1">🛝 Aires de jeux</div>
                  <div className="text-2xl font-black font-mono-data text-[var(--text-primary)]">
                    {withPlayground}
                  </div>
                  <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">
                    {parks.length ? `${Math.round((withPlayground / parks.length) * 100)}% des parcs` : "—"}
                  </div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
                  <div className="text-xs font-semibold text-[#4338CA] mb-1">📐 Surface totale</div>
                  <div className="text-2xl font-black font-mono-data text-[var(--text-primary)]">
                    {totalHa >= 100 ? Math.round(totalHa) : fr1(totalHa)}
                    <span className="text-sm font-normal text-[var(--text-tertiary)] ml-1">ha</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
                  <div className="text-xs font-semibold text-[#4338CA] mb-1">🏆 Le plus grand</div>
                  <div className="text-base font-bold text-[var(--text-primary)] leading-tight truncate">
                    {biggest?.name ?? "—"}
                  </div>
                  <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">
                    {biggest ? areaLabel(biggest) : ""}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Liste des parcs — bande ciel */}
          <section className="band band-sky py-10">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <h2 className="text-xl font-bold mb-4 gradient-text">
                Les {parks.length} parcs, du plus grand au plus petit
              </h2>
              <ol className="space-y-2.5">
                {parks.map((p, i) => {
                  const dist = parkDistanceKm(city, p);
                  const walk = walkMinutes(dist);
                  const amenities = amenitiesLine(p);
                  return (
                    <li
                      key={p.osmId}
                      className="rounded-2xl bg-white p-4 flex items-start gap-4 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]"
                    >
                      <span className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold font-mono-data grad-head-${i % 6}`}>
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <h3 className="text-base font-semibold text-[var(--text-primary)]">
                            {p.name}
                          </h3>
                          <span className="text-xs text-[var(--text-tertiary)] uppercase tracking-wider">
                            {kindLabel(p.kind)}
                          </span>
                          {p.playground && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#ECFEFF] text-[#0E7490] ring-1 ring-[#A5F3FC]">
                              🛝 aire de jeux
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-tertiary)] mt-1">
                          {p.areaM2 ? areaLabel(p) : "surface non renseignée"}
                          {walk ? ` · ${walk}` : ""}
                        </div>
                        {amenities && (
                          <div className="text-xs text-[var(--text-secondary)] mt-1">
                            {amenities}
                          </div>
                        )}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <a
                            href={mapsPlaceUrl(p.name, city.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            Google Maps
                          </a>
                          <a
                            href={mapsDirectionsUrl(p.lat, p.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--accent)]/40 px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                          >
                            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                            Itinéraire
                          </a>
                          <a
                            href={osmUrl(p.osmId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center px-1 text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                          >
                            OpenStreetMap
                          </a>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        </>
      )}

      {/* Changer d'air — l'intention originale de F59 : un parent qui tourne
          en rond dans le même parc veut découvrir ceux de la ville d'à côté.
          Seules les villes voisines déjà crawlées apparaissent (les autres
          arriveront batch après batch). */}
      {nearby.length > 0 && (
        <section className="band band-pink py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="text-xl font-bold mb-1 gradient-text">
              Changer d&apos;air — parcs à moins de 30 min
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Quand le parc du coin devient trop familier, ceux des villes voisines valent le détour.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {nearby.map((n) => {
                const top = sortedParks(n.data)[0];
                return (
                  <Link
                    key={n.city.slug}
                    href={`/villes/${n.city.slug}/parcs`}
                    className="group rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(219,39,119,0.5)] ring-1 ring-transparent transition-all hover:ring-[#F9A8D4]"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-semibold text-[var(--text-primary)] group-hover:text-[#BE185D] transition-colors">
                        {n.city.name}
                      </div>
                      <div className="text-xs font-semibold font-mono-data text-[#9D174D] shrink-0">
                        {n.distanceKm} km
                      </div>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {n.data.parks.length} parc{n.data.parks.length > 1 ? "s" : ""}
                      {top ? ` · ${top.name} (${areaLabel(top)})` : ""}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Cette page dit où aller depuis ici ; le profil plein air dit où
          s'installer pour que la question ne se pose plus. Les deux mesures sont
          indépendantes (OSM d'un côté, axe nature du seed de l'autre), donc ce
          n'est pas un doublon. Rendu sur les 540 villes, comme cette route. */}
      {/* Pour aller plus loin, source et renvois — bande lilas */}
      <section className="band band-lilac py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-4">
          <p className="rounded-2xl bg-white p-5 text-sm text-[var(--text-secondary)] leading-relaxed shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)]">
            Ce repère dit où sortir depuis {city.name}. La question d&apos;avant, celle
            du déménagement, se traite ailleurs : les{" "}
            <Link
              href="/pour-qui/amateurs-de-plein-air"
              className="text-[var(--accent)] hover:underline"
            >
              villes où la semaine se construit autour du dehors
            </Link>{" "}
            sont classées sur le cadre naturel de la commune d&apos;abord, puis sur
            l&apos;air et sur un été praticable — trois choses qu&apos;un inventaire de
            parcs ne mesure pas. Deux réserves y sont assumées et valent ici aussi :
            l&apos;air y est une moyenne départementale, identique pour toutes les
            communes d&apos;un même département, et le confort d&apos;été se déduit de
            la température moyenne de juillet, pas d&apos;un décompte de jours de
            canicule.
          </p>

          {/* ODbL — attribution is a licence condition, not decoration. */}
          <div className="rounded-2xl bg-white/80 ring-1 ring-[#E9D5FF] p-4 text-xs text-[var(--text-tertiary)] leading-relaxed">
            <strong className="text-[var(--text-secondary)]">Source :</strong> {OSM_CREDIT},
            sous licence <a href={OSM_LICENSE_URL} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">ODbL</a>.
            Extraction Overpass API du {data.crawledAt}. Les {PARKS_CITY_COUNT} villes du site ont été relevées sur OpenStreetMap.
            Un parc manque ou est mal renseigné ? <a href="https://www.openstreetmap.org/edit" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Contribuez sur OpenStreetMap</a>,
            la correction remontera à la prochaine mise à jour de nos données.
          </div>

          {/* Footer nav */}
          <div className="flex gap-3 flex-wrap pt-2">
          <Link
            href={`/villes/${slug}`}
            className="rounded-full bg-gradient-to-r from-[#4F46E5] to-[#DB2777] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            ← Profil complet de {city.name}
          </Link>
          <Link
            href={`/villes/${slug}/quartiers`}
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            🏘️ Quartiers de {city.name}
          </Link>
          <Link
            href={`/villes/${slug}/climat`}
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            ☀️ Climat de {city.name}
          </Link>
          <Link
            href="/parcs"
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            🌳 Tous les parcs, ville par ville
          </Link>
          </div>
        </div>
      </section>

      {/* Discussion — bande blanche */}
      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <DiscussionCTA citySlug={city.slug} cityName={city.name} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
