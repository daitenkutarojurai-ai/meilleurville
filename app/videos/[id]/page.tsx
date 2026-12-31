import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmojiBadge } from "@/components/EmojiBadge";
import { ExternalAnchor } from "@/components/ExternalAnchor";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { ShareLinks } from "@/components/ShareLinks";
import { VideoSection } from "@/components/VideoSection";
import { WatchPlayer } from "@/components/WatchPlayer";
import { jsonLdScript } from "@/lib/jsonld";
import { liveVideoDetails, relatedVideos, videoDetail } from "@/lib/videos";
import {
  TOPIC_EMOJI,
  TOPIC_LABEL,
  durationLabel,
  videoDate,
  videoLinks,
  videoMetaDescription,
  videoMetaTitle,
  videoObjectJsonLd,
  videoSentences,
  watchPath,
  youtubeUrl,
} from "@/lib/video-pages";

// Une page par vidéo déjà en ligne à l'heure du build (HQ-152) : c'est la « page de lecture » que
// Google demande pour indexer une vidéo. Une vidéo programmée n'a pas d'URL avant son heure ; elle
// l'obtient au premier déploiement qui démarre après. FR seulement, comme /videos : pas de hreflang.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return liveVideoDetails().map((v) => ({ id: v.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const v = videoDetail(id);
  if (!v) return {};
  const description = videoMetaDescription(v);
  const short = v.kind === "short";
  // L'affiche du site quand elle existe (405 x 720 pour un Short), sinon la carte du site.
  const image = v.poster
    ? { url: v.poster, width: short ? 405 : 960, height: short ? 720 : 540, alt: v.title }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: v.title };
  return {
    title: videoMetaTitle(v),
    description,
    alternates: { canonical: watchPath(v.id) },
    openGraph: {
      type: "video.other",
      url: watchPath(v.id),
      title: v.title,
      description,
      images: [image],
    },
    twitter: { card: v.poster && short ? "summary" : "summary_large_image", title: v.title, description, images: [image.url] },
  };
}

const H2 = "text-2xl font-bold tracking-tight gradient-text";
const LINK = "font-semibold text-[var(--accent)] hover:underline";

export default async function VideoPage({ params }: Props) {
  const { id } = await params;
  const v = videoDetail(id);
  if (!v) notFound();

  const path = watchPath(v.id);
  const sentences = videoSentences(v);
  const links = videoLinks(v);
  const related = relatedVideos(v.id, 4);
  const short = v.kind === "short";

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(videoObjectJsonLd(v))} />
      <Navbar />

      <article>
        <header className="relative overflow-hidden bg-aurora py-10 sm:py-14">
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
            {/* Porte aussi le `BreadcrumbList` : pas de second script ici. */}
            <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Vidéos", href: "/videos" }, { label: v.title }]} />
            <div className="mt-6 flex items-center gap-3">
              <EmojiBadge emoji={TOPIC_EMOJI[v.topic]} tone="pink" size="lg" />
              <span className="inline-flex min-h-8 items-center rounded-full bg-white px-3 py-1 text-sm font-bold uppercase tracking-wide text-[#4338CA] shadow-[0_6px_16px_-12px_rgba(79,70,229,0.8)]">
                {TOPIC_LABEL[v.topic]}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight gradient-text sm:text-4xl">{v.title}</h1>
            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              {short ? "Short" : "Vidéo"} MaVilleIdéale · En ligne depuis le <time dateTime={v.live}>{videoDate(v.live)}</time>
              {v.duration ? <> · {durationLabel(v.duration)}</> : null}
            </p>
          </div>
        </header>

        <section className="band band-white py-8 sm:py-12">
          <div className={`mx-auto max-w-4xl px-4 sm:px-6 ${short ? "grid gap-8 md:grid-cols-[22rem_1fr] md:items-start" : ""}`}>
            <WatchPlayer id={v.id} title={v.title} kind={v.kind} poster={v.poster} youtubeHref={youtubeUrl(v)} />

            <div className={short ? "" : "mt-8"}>
              <h2 className={H2}>De quoi parle cette vidéo</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {sentences.map((s) => (
                  <p key={s}>{s}</p>
                ))}
              </div>

              {links.length > 0 && (
                <>
                  <h2 className={`${H2} mt-8`}>Les chiffres sur le site</h2>
                  <ul className="mt-3 space-y-2">
                    {links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={LINK}>
                          {l.label} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <p className="mt-8">
                <ExternalAnchor
                  href={youtubeUrl(v)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  Voir sur YouTube
                </ExternalAnchor>
              </p>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                Le lecteur YouTube ne se charge qu&apos;au clic sur l&apos;image : avant, cette page ne contacte pas YouTube.
              </p>
              <div className="mt-5">
                <ShareLinks path={path} text={v.title} />
              </div>
            </div>
          </div>
        </section>
      </article>

      <VideoSection
        videos={related.videos}
        heading={related.sameTopic ? "Dans la même série" : "D'autres vidéos à voir"}
        band="band-pink"
        max={4}
        moreHref="/videos"
        follow={false}
      />

      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FeedbackWidget />
        </div>
      </section>
      <Footer />
    </main>
  );
}
