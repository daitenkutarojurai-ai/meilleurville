import { Metadata } from "next";
import { cityPageShareImage } from "@/lib/city-images";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { CITIES_SEED } from "@/data/cities-seed";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { cityFaq } from "@/lib/city-faq";
import { HelpCircle, ArrowLeft } from "lucide-react";
import Link from "@/components/AppLink";
import { cityAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";
import { getHousing } from "@/data/housing";
import { formatScore } from "@/lib/utils";
import { atCity } from "@/lib/place-prep";

const fr = (n: number) => formatScore(n).replace(".", ",");
const eur = (n: number) => n.toLocaleString("fr-FR");

/** « X : fait-il bon y vivre ? 16 réponses 2027 » — ouvre sur la question que pose la page
 *  (/villes/trappes/questions : 1 190 impr., 0,92 % de CTR en pos. 8,0, Search Console 2026-11). */
function questionsTitle(name: string, n: number): string {
  for (const t of [
    `${name} : fait-il bon y vivre ? ${n} réponses 2027`,
    `${name} : fait-il bon y vivre ? (2027)`,
    `${name} : questions fréquentes 2027`,
  ]) if (t.length <= 60) return t;
  return name;
}

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const faqCount = cityFaq(city, "fr").length;
  const rent = getHousing(city.slug)?.avgRentT2;
  return {
    title: questionsTitle(city.name, faqCount),
    description: clampMeta(`Fait-il bon vivre ${atCity(city.name)} ? Note ${fr(city.scores.global)}/10, sécurité ${fr(city.scores.safety)}/10${rent ? `, T2 ≈ ${eur(rent)} €` : ""}. ${faqCount} questions, ${faqCount} réponses chiffrées : loyers, trajets, écoles, climat 2040.`),
    alternates: cityAlternates("questions", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `${city.name} — questions fréquentes 2027`,
      description: `${faqCount} questions, ${faqCount} réponses chiffrées sur ${city.name}.`,
    },
  };
}

export default async function QuestionsPage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();

  const faq = cityFaq(city, "fr");
  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${city.slug}` },
    { name: "Questions fréquentes", path: `/villes/${city.slug}/questions` },
  ]);
  const faqLd = faqJsonLd(faq);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqLd)} />
      <main id="main-content" className="min-h-screen bg-[var(--bg-canvas)]">
        <Navbar />
        <section className="bg-[var(--bg-surface)] border-b border-[var(--border)] py-12">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Breadcrumbs
              items={[
                { label: "Villes", href: "/villes" },
                { label: city.name, href: `/villes/${city.slug}` },
                { label: "Questions" },
              ]}
            />
            <div className="mt-6 flex items-center gap-3">
              <div className="rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] p-2.5">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                  Questions fréquentes — {city.name}
                </h1>
                <p className="text-sm text-[var(--text-tertiary)] mt-1">
                  Données indicatives, édition 2027. Croisez toujours avec une visite sur place.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <ul className="space-y-4">
              {faq.map((item, i) => (
                <li
                  key={i}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5"
                >
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    {item.q}
                  </h2>
                  <p className="mt-2 text-[var(--text-secondary)] leading-relaxed">
                    {item.a}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-center justify-between">
              <Link
                href={`/villes/${city.slug}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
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
