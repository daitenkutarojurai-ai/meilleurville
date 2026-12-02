// Section « En vidéo » d'une page : les vidéos YouTube qui en parlent (lib/videos.ts), dans l'étagère
// cliquable de VideoShelf, + leurs données structurées VideoObject. Composant serveur ; rien du tout
// quand la page n'a aucune vidéo, même programmée (pas une ligne de JS envoyée pour rien).
// FR seulement : les vidéos sont en français, la version anglaise n'en montre pas.

import { DEFAULT_LOCALE, ORIGIN_BY_LOCALE } from "@/lib/i18n";
import { SOCIAL_FR, videosForPage, type Video } from "@/lib/videos";
import { VideoShelf } from "@/components/VideoShelf";

export function videoJsonLd(videos: Video[], now: string) {
  const origin = ORIGIN_BY_LOCALE.fr;
  return videos
    .filter((v) => v.live <= now)
    .map((v) => ({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: v.title,
      description: `${v.title}. Une vidéo MaVilleIdéale, chiffres tirés de mavilleideale.fr.`,
      thumbnailUrl: v.poster ? `${origin}${v.poster}` : `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
      uploadDate: v.live,
      embedUrl: `https://www.youtube.com/embed/${v.id}`,
      url: v.kind === "short" ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`,
    }));
}

export function VideoSection({
  path,
  heading,
  intro,
  band,
  videos,
  max,
  moreHref,
  follow = true,
}: {
  path?: string;
  heading: string;
  intro?: string;
  band?: string;
  videos?: Video[];
  max?: number;
  moreHref?: string;
  /** Boutons YouTube / Instagram / Facebook dans l'en-tête de la section. */
  follow?: boolean;
}) {
  if (DEFAULT_LOCALE !== "fr") return null;
  const list = videos ?? (path ? videosForPage(path) : []);
  if (list.length === 0) return null;
  const buildNow = new Date().toISOString();
  const ld = videoJsonLd(list, buildNow).slice(0, max);
  return (
    <>
      {ld.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      )}
      <VideoShelf videos={list} buildNow={buildNow} heading={heading} intro={intro} socials={follow ? SOCIAL_FR : []} band={band} max={max} moreHref={moreHref} />
    </>
  );
}
