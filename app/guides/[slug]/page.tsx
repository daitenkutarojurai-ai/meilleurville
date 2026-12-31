import { Metadata } from "next";
import { Clock, ListOrdered, MapPin, CalendarDays } from "lucide-react";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { GrainOverlay } from "@/components/effects/GrainOverlay";
import { cn } from "@/lib/utils";
import { CityPhotoBand } from "@/components/CityPhoto";
import { cityShareImage, guideCityPhoto } from "@/lib/city-images";
import { cardImage, socialMeta } from "@/lib/social-meta";
import { Footer } from "@/components/Footer";
import { GuideCard } from "@/components/GuideCard";
import { CommentSection } from "@/components/CommentSection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { GUIDES, GUIDE_CATEGORIES } from "@/data/guides";
import { clampMeta } from "@/lib/brand";
import { CITIES_SEED } from "@/data/cities-seed";
import { renderRich, stripMd } from "@/lib/link-cities";
import { splitParagraphs } from "@/lib/paragraphs";
import { comparePairSlug } from "@/lib/comparer-pairs";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { GUIDE_RANKINGS } from "@/lib/guide-rankings";
import { suggestNextGuides } from "@/lib/guide-suggestions";
import { slugifyTag, TAG_SLUGS } from "@/lib/guide-tags";
import { GuidePoiCard } from "@/components/GuidePoiCard";
import { guidePois } from "@/lib/guide-pois";
import { ReadingProgress } from "@/components/ReadingProgress";
import { PartnerOffers } from "@/components/PartnerOffers";
import { TicketOffer } from "@/components/TicketOffer";
import { AWIN_BUSINESS_GUIDES } from "@/lib/awin";
import { decodeParam } from "@/lib/route-params";
import { articleModifiedDate, cityPhotoJsonLd, jsonLdScript } from "@/lib/jsonld";
import { VersusScoreboard, versusCities } from "@/components/VersusScoreboard";
import { fr1 } from "@/lib/serp-lead";

// ISR Reads optimization: pure SSG (no Vercel Data Cache layer).
// revalidate=false → page built once at deploy, served from static edge cache.
export const revalidate = false;
export const dynamicParams = false;

// Build-time freshness reference — captured once at module load so render is
// pure (no Date.now() inside the component body, which the React 19 linter flags).
const BUILD_NOW = Date.now();

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeParam((await params).slug);
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};
  // metaDesc doubles as on-page copy (the /guides index cards, the "Aller plus
  // loin" strips on parent-solo), where the full text is wanted. A third of the
  // corpus runs past what a SERP renders, so clamp the tag only — same split as
  // /classements/[slug].
  const metaDesc = clampMeta(guide.metaDesc);
  const about = guideCityPhoto(guide.slug, guide.relatedCities);
  const aboutCity = about ? CITIES_SEED.find((c) => c.slug === about.slug) : undefined;
  const category = GUIDE_CATEGORIES.find((c) => c.id === guide.category);
  return {
    title: guide.metaTitle,
    description: metaDesc,
    alternates: { canonical: `/guides/${slug}` },
    ...socialMeta({
      title: guide.metaTitle,
      description: metaDesc,
      path: `/guides/${slug}`,
      // Un guide consacré à une ville partage la photo qu'il affiche en tête (1200 px, crédit
      // dans le texte alternatif, cf. `cityShareImage`). Les autres partagent la carte de leur
      // catégorie : sept images en tout, jamais une par guide (le build exporte déjà ~20 000 pages).
      image:
        (aboutCity && cityShareImage(aboutCity.slug, aboutCity.name)) ||
        cardImage(`/guides/categorie/${guide.category}/opengraph-image`, `Guides ${category?.label ?? ""}, MaVilleIdéale`),
      type: "article",
      publishedTime: guide.publishedAt,
      modifiedTime: articleModifiedDate(guide.publishedAt, guide.updatedAt),
    }),
  };
}

export default async function GuidePage({ params }: Props) {
  const slug = decodeParam((await params).slug);
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  // `g.slug !== guide.slug` : un guide qui se cite lui-même dans `relatedGuides`
  // rendait une carte « À lire ensuite » pointant sur la page courante
  // (`meilleures-villes-familles-ecoles-securite-france-2025`, trouvé le
  // 2026-09-27). Le filtre vit ici et pas dans la donnée pour que la faute ne
  // puisse pas revenir par l'un des 1 173 guides ; c'est la discipline que
  // `suggestNextGuides` applique déjà de son côté (`lib/guide-suggestions.ts`,
  // qui exclut `current.slug` avant de proposer).
  const relatedGuides = GUIDES.filter(
    (g) => g.slug !== guide.slug && guide.relatedGuides.includes(g.slug)
  );
  const nextGuides = suggestNextGuides(guide, 3);

  // Prev/next siblings within the same category, ordered by publish date so
  // navigation feels editorial rather than alphabetical.
  const siblings = GUIDES.filter((g) => g.category === guide.category).sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );
  const idx = siblings.findIndex((g) => g.slug === guide.slug);
  const prevGuide = idx > 0 ? siblings[idx - 1] : null;
  const nextSibling = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const relatedCities = CITIES_SEED.filter((c) => guide.relatedCities.includes(c.slug));
  const comparablePairs = relatedCities.slice(0, 4).flatMap((cityA, i) =>
    relatedCities.slice(i + 1, i + 3).flatMap((cityB) => {
      const slug = comparePairSlug(cityA.slug, cityB.slug);
      return slug ? [{ slug, cityA, cityB }] : [];
    })
  );
  const hero = guideCityPhoto(guide.slug, guide.relatedCities);
  const pois = guidePois(guide.slug);
  // Billets partenaires : seulement sur les guides « 10 choses à faire », pour la ville du guide.
  const ticketCity = guide.slug.startsWith("10-choses-a-faire-")
    ? CITIES_SEED.find((c) => c.slug === guide.relatedCities[0])
    : undefined;
  const heroCityName = hero ? CITIES_SEED.find((c) => c.slug === hero.slug)?.name ?? hero.slug : null;
  const catMeta = GUIDE_CATEGORIES.find((c) => c.id === guide.category);
  const versus = versusCities(guide.slug, guide.relatedCities.map((s) => CITIES_SEED.find((c) => c.slug === s)).filter((c): c is NonNullable<typeof c> => Boolean(c)));

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";
  const articleWordCount = guide.sections.reduce(
    (n, s) => n + (s.body?.match(/\S+/g)?.length ?? 0),
    (guide.intro?.match(/\S+/g)?.length ?? 0)
  );
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: stripMd(guide.intro),
    url: `${baseUrl}/guides/${guide.slug}`,
    // La photo affichée en tête du guide quand il y en a une, sinon le visuel du
    // site. `/guides/<slug>/opengraph-image` n'existe plus depuis l'export statique.
    image: hero && heroCityName
      ? cityPhotoJsonLd(hero.photo, heroCityName, baseUrl)
      : `${baseUrl}/opengraph-image`,
    datePublished: guide.publishedAt,
    dateModified: articleModifiedDate(guide.publishedAt, guide.updatedAt),
    inLanguage: "fr-FR",
    keywords: guide.tags?.join(", "),
    wordCount: articleWordCount,
    timeRequired: `PT${guide.readMinutes}M`,
    author: { "@type": "Organization", name: "MaVilleIdéale", url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: "MaVilleIdéale",
      url: baseUrl,
      logo: { "@type": "ImageObject", url: `${baseUrl}/icon-512.png`, width: 512, height: 512 },
    },
  };

  // Bloc à part : `breadcrumb` est une propriété de WebPage, pas d'Article.
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "MaVilleIdéale", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${baseUrl}/guides` },
      { "@type": "ListItem", position: 3, name: guide.title, item: `${baseUrl}/guides/${guide.slug}` },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.sections.map((s) => ({
      "@type": "Question",
      name: s.heading,
      acceptedAnswer: { "@type": "Answer", text: stripMd(s.body) },
    })),
  };

  return (
    <main id="main-content" className="min-h-screen">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(articleJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />
      <Navbar />

      {/* Article header */}
      <section className="relative overflow-hidden bg-aurora py-12">
        {/* « Couleurs » hero: full aurora, plus a glow tinted by the guide's
            category so two categories don't open on the same colour. */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className={cn("absolute -top-28 -right-24 h-80 w-80 rounded-full blur-[110px] opacity-30 animate-drift", catMeta?.glow ?? "bg-[var(--accent)]")} />
          <div className="absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-[var(--accent)]/12 blur-[100px] animate-drift" style={{ animationDelay: "2s" }} />
        </div>
        <GrainOverlay opacity={0.14} blend="overlay" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs text-[var(--text-tertiary)] shadow-sm">
            <Link href="/" className="hover:text-[var(--text-secondary)] transition-colors">Accueil</Link>
            <span>/</span>
            <Link href="/guides" className="hover:text-[var(--text-secondary)] transition-colors">Guides</Link>
            <span>/</span>
            <span className="text-[var(--text-secondary)] truncate">{guide.title}</span>
          </nav>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl grad-head-5 text-3xl shadow-[0_10px_24px_-10px_rgba(79,70,229,0.7)]">
              {guide.emoji}
            </div>
            {catMeta && (
              <Link
                href={`/guides?categorie=${catMeta.id}`}
                className={cn("rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition-colors hover:brightness-110", catMeta.bg, catMeta.color)}
              >
                {catMeta.emoji} {catMeta.label}
              </Link>
            )}
          </div>

          <h1 className="mb-4 text-3xl sm:text-4xl font-bold leading-tight tracking-tight gradient-text">
            {guide.title}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--text-secondary)]">
            {renderRich(guide.intro)}
          </p>

          {/* Glass facts strip — replaces the lone grey "7 min · Mis à jour le…" line */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Clock, value: `${guide.readMinutes} min`, label: "de lecture" },
              { icon: ListOrdered, value: String(guide.sections.length), label: "sections" },
              ...(relatedCities.length
                ? [{ icon: MapPin, value: String(relatedCities.length), label: relatedCities.length > 1 ? "villes citées" : "ville citée" }]
                : []),
              {
                icon: CalendarDays,
                value: new Date(guide.updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
                label: `mis à jour ${new Date(guide.updatedAt).getFullYear()}`,
              },
            ].map(({ icon: Icon, value, label }, i) => (
              <div key={label} className="rounded-2xl bg-white/85 p-4 shadow-[0_8px_22px_-14px_rgba(79,70,229,0.6)]">
                <span className={cn("mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg", `grad-head-${i % 6}`)}>
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <div className="font-mono-data text-xl font-bold text-[var(--text-primary)]">{value}</div>
                <div className="text-xs text-[var(--text-secondary)]">{label}</div>
              </div>
            ))}
          </div>

          {hero && heroCityName && (
            <CityPhotoBand photo={hero.photo} cityName={heroCityName} className="mt-8" />
          )}
        </div>
      </section>

      {/* Body — its own indigo band; the TOC, the section cards and the sidebar
          cards are white so they lift off it. */}
      <section className="band band-indigo">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Main article */}
          <article className="flex-1 min-w-0">
            {versus && <VersusScoreboard a={versus[0]} b={versus[1]} />}
            {/* Table of contents */}
            <div className="mb-8 overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)]">
              <p className="grad-head-0 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest">
                Table des matières
              </p>
              <div className="p-5">
              <ol className="space-y-2">
                {guide.sections.map((s, i) => (
                  <li key={i}>
                    <a
                      href={`#section-${i}`}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors flex items-start gap-2"
                    >
                      <span className="mt-0.5 flex-shrink-0 rounded-full bg-[var(--band-indigo)] px-1.5 font-mono text-xs font-semibold text-[var(--accent)]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              </div>
            </div>

            {/* Sections — each on its own raised card. As flat paragraphs on a
                white page, ten sections read as one undifferentiated wall. */}
            <div className="space-y-6">
              {guide.sections.map((section, i) => {
                const poi = pois?.[String(i)];
                return (
                  <section
                    key={i}
                    id={`section-${i}`}
                    className="scroll-mt-24 rounded-2xl bg-white p-5 shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)] transition-shadow hover:shadow-[0_16px_36px_-16px_rgba(79,70,229,0.6)] sm:p-7"
                  >
                    <h2 className="mb-4 flex items-baseline gap-3 text-lg font-bold text-[var(--text-primary)]">
                      <span
                        className={cn(
                          "flex-shrink-0 rounded-full px-2.5 py-0.5 font-mono-data text-xs font-semibold",
                          i % 2 === 0 ? "grad-head-0" : "grad-head-5",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{section.heading}</span>
                    </h2>
                    <div className="space-y-4">
                      {(() => {
                        const used = new Set<string>();
                        return splitParagraphs(section.body).map((para, j) => (
                          <p key={j} className="text-base leading-[1.75] text-[var(--text-secondary)]">
                            {renderRich(para, { linkify: true, excludeSlug: guide.relatedCities[0], used })}
                          </p>
                        ));
                      })()}
                    </div>
                    {poi && heroCityName && <GuidePoiCard poi={poi} cityName={heroCityName} />}
                  </section>
                );
              })}
            </div>

            {GUIDE_RANKINGS[guide.slug] && (
              <nav aria-label="Classements à jour" className="mt-6 grid gap-3 sm:grid-cols-2">
                {GUIDE_RANKINGS[guide.slug].map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className="block rounded-2xl bg-white px-5 py-4 ring-1 ring-[var(--accent)]/15 transition-shadow hover:ring-[var(--accent)]/50"
                  >
                    <span className="block font-semibold text-[var(--accent)]">{r.label} →</span>
                    <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{r.text}</span>
                  </Link>
                ))}
              </nav>
            )}

            {ticketCity && (
              <div className="mt-6">
                <TicketOffer citySlug={ticketCity.slug} cityName={ticketCity.name} placement="guide" />
              </div>
            )}

            {AWIN_BUSINESS_GUIDES.has(guide.slug) && (
              <div className="mt-6">
                <PartnerOffers
                  placement="entreprise"
                  clickref={`guide-${guide.slug.slice(0, 38)}`}
                  title="Trouver une adresse pour son entreprise"
                />
              </div>
            )}

            <div className="mt-10">
              <FeedbackWidget />
            </div>

          </article>

          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0 space-y-6 lg:sticky lg:top-20 lg:self-start">
            {/* Related cities */}
            {relatedCities.length > 0 && (
              <div className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)]">
                <p className="grad-head-5 px-5 py-2.5 text-xs uppercase tracking-widest font-semibold">
                  Villes mentionnées
                </p>
                <div className="space-y-1 p-3">
                  {relatedCities.map((city) => (
                    <Link
                      key={city.slug}
                      href={`/villes/${city.slug}`}
                      className="flex items-center justify-between group rounded-lg hover:bg-[var(--band-indigo)] px-2 py-1.5 transition-colors"
                    >
                      <span className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                        {city.name}
                      </span>
                      <span className="rounded-full bg-[var(--band-indigo)] px-2 py-0.5 text-xs font-bold font-mono-data text-[var(--accent)]">
                        {fr1(city.scores.global)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Compare pairs between related cities */}
            {comparablePairs.length > 0 && (
              <div className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)]">
                <p className="grad-head-0 px-5 py-2.5 text-xs uppercase tracking-widest font-semibold">
                  Comparer ces villes
                </p>
                <div className="space-y-1 p-3">
                  {comparablePairs.map(({ slug, cityA, cityB }) => (
                    <Link
                      key={slug}
                      href={`/comparer/${slug}`}
                      className="flex items-center justify-between group rounded-lg hover:bg-[var(--band-indigo)] px-2 py-1.5 transition-colors"
                    >
                      <span className="text-xs text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                        {cityA.name} vs {cityB.name}
                      </span>
                      <span className="text-xs text-[var(--accent)]">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Related guides */}
            {relatedGuides.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold mb-3">
                  Guides associés
                </p>
                <div className="space-y-3">
                  {relatedGuides.map((g) => (
                    <GuideCard key={g.slug} guide={g} now={BUILD_NOW} />
                  ))}
                </div>
              </div>
            )}

            {/* All guides link */}
            <Link
              href="/guides"
              className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[var(--accent)] shadow-sm transition-colors hover:bg-white/80"
            >
              ← Tous les guides
            </Link>
          </aside>
        </div>
      </div>
      </section>

      {/* Keep reading — tags, suggestions and prev/next in a sky band, closed by
          the page's single bold call-to-action. */}
      <section className="band band-sky">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        {/* Tags — linked when the tag has a /tags/[slug] aggregate page */}
        <div className="flex flex-wrap gap-2">
          {guide.tags.map((tag) => {
            const tagSlug = slugifyTag(tag);
            const hasPage = TAG_SLUGS.includes(tagSlug);
            return hasPage ? (
              <Link
                key={tag}
                href={`/tags/${tagSlug}`}
                className="text-xs px-3 py-1 rounded-full bg-white font-medium text-[var(--accent)] shadow-sm hover:bg-[var(--accent)] hover:text-white transition-colors"
              >
                {tag}
              </Link>
            ) : (
              <span key={tag} className="text-xs px-3 py-1 rounded-full bg-white/70 text-[var(--text-secondary)]">
                {tag}
              </span>
            );
          })}
        </div>

        {/* Lire ensuite — auto-suggested by category + city + tag overlap */}
        {nextGuides.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xl font-bold tracking-tight gradient-text">
              Lire ensuite
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {nextGuides.map((g, j) => {
                const cat = GUIDE_CATEGORIES.find((c) => c.id === g.category);
                return (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className="group rounded-2xl bg-white p-4 shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)] transition-shadow hover:shadow-[0_16px_36px_-16px_rgba(79,70,229,0.65)]"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl text-xl", `grad-head-${j % 6}`)}>{g.emoji}</span>
                      {cat && (
                        <span className={`text-[10px] font-semibold uppercase tracking-wide ${cat.color}`}>
                          {cat.label}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent)] transition-colors">
                      {g.title}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-2">
                      {g.readMinutes} min
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Prev / next within category */}
        {(prevGuide || nextSibling) && (
          <nav aria-label="Navigation guides" className="mt-10 grid sm:grid-cols-2 gap-3">
            {prevGuide ? (
              <Link
                href={`/guides/${prevGuide.slug}`}
                rel="prev"
                className="group rounded-2xl bg-white p-4 shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)] transition-shadow hover:shadow-[0_16px_36px_-16px_rgba(79,70,229,0.65)]"
              >
                <p className="text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold mb-1">
                  ← Guide précédent
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                  {prevGuide.emoji} {prevGuide.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
            {nextSibling && (
              <Link
                href={`/guides/${nextSibling.slug}`}
                rel="next"
                className="group rounded-2xl bg-white p-4 shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)] transition-shadow hover:shadow-[0_16px_36px_-16px_rgba(79,70,229,0.65)] sm:text-right"
              >
                <p className="text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold mb-1">
                  Guide suivant →
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                  {nextSibling.emoji} {nextSibling.title}
                </p>
              </Link>
            )}
          </nav>
        )}

        {/* CTA after article */}
        <div className="band-bold mt-10 rounded-2xl p-6 shadow-[0_14px_32px_-16px_rgba(109,63,216,0.8)]">
          <p className="font-semibold text-[var(--text-primary)] mb-1">
            Trouvez votre ville en 3 minutes
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Quelques questions sur votre budget, le climat et votre rythme de vie, et une liste de villes classée pour vous.
          </p>
          <Link
            href="/city-match"
            className="inline-flex items-center gap-2 rounded-full bg-white text-[var(--accent-hover)] font-semibold px-5 py-2.5 text-sm hover:bg-white/90 transition-colors"
          >
            ✨ Faire le quiz
          </Link>
        </div>
      </div>
      </section>

      {/* The guides are the site's biggest organic entry surface and had no
          email capture at all — the newsletter block lived only on the two
          homepages, which almost nobody lands on first. */}
      <section className="band band-aqua">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-2">
        <NewsletterSection compact />
      </div>
      </section>

      <section className="band band-pink">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <CommentSection
          topic={`guide:${guide.slug}`}
          title="Vos retours sur ce guide"
          emptyHint="Une remarque, une question, un point que vous voulez ajouter ? Lancez la discussion."
        />
      </div>
      </section>

      <Footer />
    </main>
  );
}
