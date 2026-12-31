import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CommentSection } from "@/components/CommentSection";
import { EmojiBadge, toneFor } from "@/components/EmojiBadge";
import { ExternalAnchor } from "@/components/ExternalAnchor";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { ReportCTA } from "@/components/ReportCTA";
import { ShareLinks } from "@/components/ShareLinks";
import { VideoSection } from "@/components/VideoSection";
import { ArticleCard } from "@/components/ArticleCard";
import { SITE_URL, jsonLdScript } from "@/lib/jsonld";
import { renderRich } from "@/lib/link-cities";
import { articleDate, articleModified, articlePath, articleTime, getArticle, publishedArticles } from "@/lib/articles";
import { KIND_LABEL, type Article, type ArticleBlock, type Cell } from "@/lib/articles/types";

export const dynamic = "force-static";
// Seuls les articles déjà en ligne à l'heure du build ont une page : un article programmé n'a
// pas d'URL avant son heure.
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedArticles().map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const ogImage = (a: Article) => `${articlePath(a)}/opengraph-image`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return {
    title: a.metaTitle,
    description: a.description,
    // FR seulement, comme le reste de /actualites : pas de hreflang.
    alternates: { canonical: articlePath(a), types: { "application/rss+xml": "/actualites/feed.xml" } },
    openGraph: {
      type: "article",
      url: articlePath(a),
      title: a.title,
      description: a.description,
      images: [{ url: ogImage(a), width: 1200, height: 630, alt: a.title }],
      publishedTime: a.publishedAt,
      modifiedTime: articleModified(a),
      section: KIND_LABEL[a.kind],
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.description, images: [ogImage(a)] },
  };
}

const H2 = "text-2xl font-bold tracking-tight gradient-text scroll-mt-24";
const CARD = "rounded-2xl bg-white p-5 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]";
const LINK = "font-semibold text-[var(--accent)] hover:underline";

function CellView({ cell }: { cell: Cell }) {
  if (typeof cell === "string") return <>{cell}</>;
  return (
    <Link href={cell.href} className={LINK}>
      {cell.text}
    </Link>
  );
}

function Block({ block, used }: { block: ArticleBlock; used: Set<string> }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={block.id} className={`${H2} mt-10`}>
          {block.text}
        </h2>
      );
    case "p":
      return <p className="mt-4 leading-relaxed text-[var(--text-secondary)] sm:text-lg">{renderRich(block.text, { linkify: true, used })}</p>;
    case "stats":
      return (
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {block.items.map((s) => (
            <div key={s.label} className={`${CARD} flex flex-col-reverse`}>
              <dt className="mt-1 text-sm text-[var(--text-secondary)]">{s.label}</dt>
              <dd className="text-3xl font-black tracking-tight gradient-text">{s.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "list":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--text-secondary)] sm:text-lg">
          {block.items.map((item) => (
            <li key={item}>{renderRich(item, { linkify: true, used })}</li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <aside className="mt-6 rounded-2xl bg-[var(--band-indigo)] p-5">
          <p className="font-bold text-[var(--text-primary)]">{block.title}</p>
          <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">{block.text}</p>
        </aside>
      );
    case "table": {
      const right = new Set(block.right ?? []);
      return (
        <figure className={`${CARD} mt-6 p-0`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[20rem] border-collapse text-left text-sm sm:text-base">
              <caption className="px-5 pb-2 pt-5 text-left font-bold text-[var(--text-primary)]">{block.caption}</caption>
              <thead>
                <tr className="border-b border-[#E0E7FF] text-xs uppercase tracking-wide text-[var(--text-secondary)]">
                  {block.head.map((h, i) => (
                    <th key={h} scope="col" className={`px-5 py-2 font-semibold ${right.has(i) ? "text-right" : ""}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="border-b border-[#EEF2FF] last:border-0">
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className={`px-5 py-2 font-semibold text-[var(--text-primary)] ${right.has(i) ? "text-right tabular-nums" : ""}`}>
                          <CellView cell={cell} />
                        </th>
                      ) : (
                        <td key={i} className={`px-5 py-2 text-[var(--text-secondary)] ${right.has(i) ? "whitespace-nowrap text-right tabular-nums" : ""}`}>
                          <CellView cell={cell} />
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note && <figcaption className="px-5 pb-4 pt-3 text-sm text-[var(--text-secondary)]">{block.note}</figcaption>}
        </figure>
      );
    }
  }
}

function wordCount(a: Article): number {
  const parts: string[] = [a.lead];
  for (const b of a.blocks) {
    if (b.type === "p" || b.type === "h2") parts.push(b.text);
    else if (b.type === "callout") parts.push(b.title, b.text);
    else if (b.type === "list") parts.push(...b.items);
  }
  return parts.join(" ").split(/\s+/).filter(Boolean).length;
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const path = articlePath(a);
  const url = `${SITE_URL}${path}`;
  const others = publishedArticles().filter((o) => o.slug !== a.slug).slice(0, 3);
  const toc = a.blocks.flatMap((b) => (b.type === "h2" ? [b] : []));
  // Une ville n'est liée à sa fiche qu'à sa première mention dans le texte.
  const used = new Set<string>();

  const newsArticle = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.description,
    datePublished: a.publishedAt,
    dateModified: articleModified(a),
    inLanguage: "fr-FR",
    articleSection: KIND_LABEL[a.kind],
    wordCount: wordCount(a),
    isAccessibleForFree: true,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [`${SITE_URL}${ogImage(a)}`],
    author: { "@type": "Organization", name: "La rédaction de MaVilleIdéale", url: `${SITE_URL}/about#redaction` },
    publisher: {
      "@type": "Organization",
      name: "MaVilleIdéale",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    },
  };

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(newsArticle)} />
      <Navbar />

      <article>
        <header className="relative overflow-hidden bg-aurora py-10 sm:py-14">
          <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
            {/* Porte aussi le `BreadcrumbList` : pas de second script ici. */}
            <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Actualités", href: "/actualites" }, { label: a.metaTitle }]} />
            <div className="mt-6 flex items-center gap-3">
              <EmojiBadge emoji={a.emoji} tone={toneFor(a.slug)} size="lg" />
              <span className="inline-flex min-h-8 items-center rounded-full bg-white px-3 py-1 text-sm font-bold uppercase tracking-wide text-[#4338CA] shadow-[0_6px_16px_-12px_rgba(79,70,229,0.8)]">
                {KIND_LABEL[a.kind]}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight gradient-text sm:text-4xl">{a.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-[var(--text-primary)] sm:text-xl">{a.lead}</p>
            <p className="mt-5 text-sm text-[var(--text-secondary)]">
              Par{" "}
              <Link href="/about#redaction" className={LINK}>
                la rédaction de MaVilleIdéale
              </Link>
              {" · "}Publié le <time dateTime={a.publishedAt}>{articleDate(a.publishedAt)} à {articleTime(a.publishedAt)}</time>
              {a.updatedAt && (
                <>
                  {" · "}Mis à jour le <time dateTime={a.updatedAt}>{articleDate(a.updatedAt)}</time>
                </>
              )}
            </p>
            <div className="mt-5">
              <ShareLinks path={path} text={a.title} />
            </div>
          </div>
        </header>

        <section className="band band-white py-8 sm:py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className={`${CARD} flex flex-wrap items-baseline gap-x-4 gap-y-1`}>
              <span className="text-4xl font-black tracking-tight gradient-text sm:text-5xl">{a.figure.value}</span>
              <span className="text-[var(--text-secondary)] sm:text-lg">{a.figure.label}</span>
            </div>
            {toc.length > 1 && (
              <nav aria-label="Dans cet article" className="mt-5 flex flex-wrap gap-2 text-sm">
                {toc.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className="inline-flex min-h-9 items-center rounded-full bg-[var(--band-indigo)] px-3 py-1.5 font-semibold text-[#4338CA] hover:bg-[#E0E7FF]"
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            )}
            {a.blocks.map((block, i) => (
              <Block key={i} block={block} used={used} />
            ))}
          </div>
        </section>
      </article>

      <VideoSection path={path} heading="Le sujet en vidéo" intro="La version courte, sur la carte." band="band-sky" max={2} moreHref="/videos" />

      <section className="band band-pink py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="votre-avis" className={H2}>À vous de trancher</h2>
          <p className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{a.question}</p>
          <CommentSection
            topic={`actu:${a.slug}`}
            title="Vos réponses"
            emptyHint="Personne n'a encore répondu. Lancez le débat."
            className="mt-5"
            subscribeContext={`actu-${a.slug}`}
          />
          <div className="mt-5">
            <ShareLinks path={path} text={a.title} label="Envoyer à quelqu'un qui n'est pas d'accord" />
          </div>
        </div>
      </section>

      <section className="band band-lilac py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="methode" className={H2}>Comment nous avons compté</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--text-secondary)]">
            {a.method.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold text-[var(--text-primary)]">Sources</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--text-secondary)]">
            {a.sources.map((s) => (
              <li key={s.href}>
                {s.href.startsWith("/") ? (
                  <Link href={s.href} className={LINK}>
                    {s.label}
                  </Link>
                ) : (
                  <ExternalAnchor href={s.href} className={LINK}>
                    {s.label}
                  </ExternalAnchor>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl bg-white p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
            Cet article a été rédigé avec l&apos;aide d&apos;une IA (Claude, d&apos;Anthropic) à partir des données du site.
            Ses chiffres ne sont pas écrits à la main : ils sont calculés depuis nos fichiers de données à chaque
            publication. MaVilleIdéale ne vend aucune place dans ses classements.{" "}
            <Link href="/about#redaction" className={LINK}>
              Qui écrit, et comment
            </Link>
            .
          </p>
          <ReportCTA
            kinds={["erreur"]}
            title="Un chiffre vous semble faux ?"
            text="Dites-nous lequel et pourquoi. Nous vérifions, nous corrigeons, et nous datons la correction."
            className="mt-5"
          />
        </div>
      </section>

      <section className="band band-sky py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="pour-aller-plus-loin" className={H2}>Pour aller plus loin</h2>
          <ul className="mt-4 space-y-2">
            {a.related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className={LINK}>
                  {r.label} →
                </Link>
              </li>
            ))}
          </ul>
          {others.length > 0 && (
            <>
              <h3 className="mt-8 font-bold text-[var(--text-primary)]">À lire aussi</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {others.map((o) => (
                  <ArticleCard key={o.slug} article={o} />
                ))}
              </div>
            </>
          )}
          <p className="mt-6 text-sm text-[var(--text-secondary)]">
            <Link href="/actualites" className={LINK}>
              Toutes les actualités
            </Link>
            {" · "}
            <a href="/actualites/feed.xml" className={LINK}>
              Flux RSS
            </a>
          </p>
        </div>
      </section>

      <FeedbackWidget />
      <Footer />
    </main>
  );
}
