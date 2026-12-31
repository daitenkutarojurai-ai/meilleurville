import { Metadata } from "next";
import { notFound } from "next/navigation";
import { CITIES_SEED } from "@/data/cities-seed";
import { getHousing } from "@/data/housing";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CityProfile } from "./CityProfile";
import { buildCityProfileData } from "@/lib/city-profile-data";
import { CityJsonLd } from "@/components/CityJsonLd";
import { CityGuidesList } from "@/components/CityGuidesList";
import { CityNewsSection } from "@/components/CityNewsSection";
import { VideoSection } from "@/components/VideoSection";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { ORIGIN_BY_LOCALE, pathAlternates } from "@/lib/i18n";
import { cityFaq } from "@/lib/city-faq";
import { cityPhoto, cityShareImage } from "@/lib/city-images";
import { socialMeta } from "@/lib/social-meta";
import { formatScore } from "@/lib/utils";
import { GUIDES } from "@/data/guides";
import { clampMeta, fitTitle } from "@/lib/brand";

/** « Vivre à X : avis, loyers et quartiers 2027 », raccourci par paliers sous 60 caractères.
 *  La requête que la fiche doit gagner est « vivre à X » / « X avis » (Search Console 2026-11 :
 *  « vivre à rennes » en position 19, fiches ville à 1,17 % de CTR contre 1,29 % pour le site). */
function cityTitle(name: string): string {
  for (const t of [
    `Vivre à ${name} : avis, loyers et quartiers 2027`,
    `Vivre à ${name} : avis et loyers 2027`,
    `Vivre à ${name} : avis 2027`,
  ]) if (t.length <= 60) return t;
  return `Vivre à ${name}`;
}

// Pure static export (output:"export" on Cloudflare) — no ISR/runtime cache.
// revalidate=false → page built once at deploy, served from static edge cache.
export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const housing = getHousing(city.slug);
  const rentHint = housing ? ` Loyer T2 ≈ ${housing.avgRentT2} €/mois.` : "";
  const note = formatScore(city.scores.global).replace(".", ",");
  const sharePhoto = cityShareImage(city.slug, city.name);
  return {
    title: cityTitle(city.name),
    // No generic "Comparez avec d'autres villes." tail: it said nothing a
    // searcher wants and pushed 495 of the 540 city descriptions past the ~160
    // chars Google renders, so the rent figure — the part people actually scan
    // for — was what got cut. Without it, only 15 still overrun.
    description: clampMeta(`Vivre à ${city.name} (${city.department}) : note ${formatScore(city.scores.global).replace(".", ",")}/10 sur 8 critères.${rentHint} Quartiers, points forts, points faibles et avis d'habitants.`),
    // City slugs are 1:1 across locales, so the EN equivalent is exact.
    // Via pathAlternates() plutôt qu'à la main : la carte écrite ici n'annonçait
    // que fr-FR / en-US, donc un anglophone hors des États-Unis retombait sur le
    // x-default, c'est-à-dire sur cette page française (audit 2026-08-19).
    alternates: pathAlternates(`/villes/${slug}`, `/cities/${slug}`),
    ...socialMeta({
      title: fitTitle(`${city.name} · ${note}/10 · MaVilleIdéale`, 60),
      description: clampMeta(`Score QdV ${note}/10 · ${city.region} · ${city.characterTags.slice(0, 3).join(", ")}`, 160),
      path: `/villes/${slug}`,
      // La photo de la ville en 1200 px (Google Discover demande cette largeur). Sans photo
      // assez large, la carte générée par l'opengraph-image.tsx voisin reste en place.
      ...(sharePhoto ? { image: sharePhoto } : { imageFile: true as const }),
    }),
  };
}

export default async function CityPage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();

  const faq = cityFaq(city, "fr");
  const photo = cityPhoto(city.slug);
  // Le guide « s'installer à X » de la ville, s'il existe : la fiche vise « vivre à X »,
  // le guide « s'installer à X » ; les deux se citent au lieu de se concurrencer.
  const installGuide = GUIDES.find((g) => g.slug.startsWith(`vivre-a-${city.slug}-`));
  return (
    <main id="main-content" className="min-h-screen">
      <CityJsonLd city={city} faq={faq} photo={photo} />
      <Navbar />
      <CityProfile city={city} data={buildCityProfileData(city)} faq={faq} photo={photo} installGuideHref={installGuide ? `/guides/${installGuide.slug}` : undefined} />
      <VideoSection path={`/villes/${city.slug}`} heading={`${city.name} en vidéo`} intro={`Nos vidéos où ${city.name} est à l'affiche : duels, chiffres clés, classements.`} band="band-pink" />
      <CityNewsSection slug={city.slug} name={city.name} />
      <CityGuidesList slug={city.slug} name={city.name} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 pb-12">
        <FeedbackWidget />
      </div>
      <Footer />
    </main>
  );
}
