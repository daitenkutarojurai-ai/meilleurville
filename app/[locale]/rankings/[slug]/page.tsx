import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RANKING_META, getRankedCities, type RankingSlug } from "@/lib/rankings";
import { rankingEn } from "@/lib/rankings-en";
import { RankingVerdict } from "@/components/RankingVerdict";
import { scoreColor } from "@/lib/utils";
import { ORIGIN_BY_LOCALE, hreflangLanguagesEn } from "@/lib/i18n";
import { jsonLdScript } from "@/lib/jsonld";

const EN_BASE = ORIGIN_BY_LOCALE.en;

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  // Cross-product locale × slug. Only EN is generated here (the parent
  // [locale] layout 404s anything other than "en").
  return Object.keys(RANKING_META).map((slug) => ({ locale: "en", slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in RANKING_META)) return {};
  const en = rankingEn(slug, RANKING_META[slug as RankingSlug]);
  return {
    title: en.headline,
    description: en.description,
    alternates: { canonical: `${EN_BASE}/rankings/${slug}`, languages: hreflangLanguagesEn(`/rankings/${slug}`) },
    openGraph: { title: en.headline, description: en.description, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function EnRankingDetailPage({ params }: Props) {
  const { slug } = await params;
  if (!(slug in RANKING_META)) notFound();

  const meta = RANKING_META[slug as RankingSlug];
  const en = rankingEn(slug, meta);
  const ranked = getRankedCities(slug as RankingSlug);
  const top30 = ranked.slice(0, 30);
  const rankingSlugs = Object.keys(RANKING_META);
  const sheetNo = String(rankingSlugs.indexOf(slug) + 1).padStart(2, "0");
  const sheetTotal = String(rankingSlugs.length).padStart(2, "0");

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: en.headline,
        url: `${EN_BASE}/rankings/${slug}`,
        numberOfItems: ranked.length,
        // Pas d'`itemListOrder` : la jumelle FR (`app/classements/[slug]`) n'en
        // déclare pas non plus, et la valeur qui était ici — `ItemListOrderAscending`
        // — annonçait aux moteurs une liste du pire au meilleur alors qu'elle est
        // publiée du meilleur au pire. Le sens de tri restant à trancher au fond
        // (les 19 classements ont des ex æquo stricts dans leur top 10, cf.
        // docs/integrite-2026-08-28.md), on retire l'affirmation fausse plutôt
        // que d'en écrire une autre que le FR ne porte pas.
        itemListElement: top30.slice(0, 25).map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: r.city.name,
          url: `${EN_BASE}/cities/${r.city.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: EN_BASE },
          { "@type": "ListItem", position: 2, name: "Rankings", item: `${EN_BASE}/rankings` },
          { "@type": "ListItem", position: 3, name: en.label, item: `${EN_BASE}/rankings/${slug}` },
        ],
      },
    ],
  };

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd)} />
      <Navbar />

      {/* Hero « Couleurs » — aurora wash, vivid numbered tile (grad-head-N,
          same rotation as the FR twin and both hubs). */}
      <section className="bg-aurora">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-16 pb-10">
        <nav className="mb-6 text-sm text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
          {" · "}
          <Link href="/rankings" className="hover:text-[var(--accent)]">Rankings</Link>
          {" · "}
          <span>{en.label}</span>
        </nav>
        <div
          className={`grad-head-${(Number(sheetNo) - 1) % 6} mb-4 flex h-14 w-14 items-center justify-center rounded-2xl font-mono-data text-lg font-bold shadow-[0_10px_24px_-10px_rgba(79,70,229,0.8)]`}
          aria-hidden
        >
          {sheetNo}
        </div>
        <p className="mb-3 inline-flex items-center rounded-full bg-white/80 px-3 py-1 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--accent-hover)] font-semibold ring-1 ring-[var(--accent)]/20 shadow-sm">
          Ranking {sheetNo} / {sheetTotal} · 2026 edition · {ranked.length} cities
        </p>
        <h1 className="mb-4 text-3xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-tight">
          {en.headline}
        </h1>
        <p className="text-[var(--text-secondary)] text-lg max-w-3xl">
          {en.description}
        </p>
        <RankingVerdict top={ranked.slice(0, 3)} total={ranked.length} locale="en" />
      </div>
      </section>

      <section className="band band-indigo">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <h2 id="classement-complet" className="text-xl font-bold mb-4 scroll-mt-24 text-[var(--text-primary)]">
          Top {top30.length} · {en.label}
        </h2>
        <ol className="space-y-2">
          {top30.map((r) => (
            <li key={r.city.slug}>
              <Link
                href={`/cities/${r.city.slug}`}
                className="group flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-[var(--accent)]/12 shadow-[0_8px_22px_-16px_rgba(79,70,229,0.55)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-14px_rgba(219,39,119,0.5)]"
              >
                <span className="font-mono-data text-sm font-bold w-12 shrink-0 text-center rounded-full bg-[var(--accent-soft)] py-1 text-[var(--accent-hover)] ring-1 ring-[var(--accent)]/20">
                  #{r.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">{r.city.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    {r.city.region ?? ""}{r.city.department ? ` · ${r.city.department}` : ""}
                  </p>
                </div>
                <span
                  className={`font-mono-data font-bold text-2xl ${scoreColor(r.score)}`}
                  aria-label={`Score ${r.score} out of 10`}
                >
                  {r.score.toFixed(1)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      </section>

      <section className="band band-pink">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-[var(--accent-pink)]/15 shadow-[0_10px_26px_-18px_rgba(219,39,119,0.5)]">
          <h2 className="text-lg font-bold mb-3 text-[var(--text-primary)]">Methodology</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{en.methodology}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 ring-1 ring-[var(--accent-pink)]/15 shadow-[0_10px_26px_-18px_rgba(219,39,119,0.5)]">
          <h2 className="text-lg font-bold mb-3 text-[var(--text-primary)]">What we look at</h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {en.why.map((line) => (
              <li key={line} className="flex gap-2">
                <span aria-hidden className="text-[var(--accent)]">·</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </section>

      <Footer />
    </main>
  );
}
