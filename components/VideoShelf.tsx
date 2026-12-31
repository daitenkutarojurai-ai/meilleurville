"use client";

// Étagère de vidéos YouTube (2026-12-02). La page ne charge rien de YouTube : chaque vidéo est une affiche
// servie par le site (public/video-posters) sous un lien vers YouTube. Au clic, le lecteur
// youtube-nocookie remplace l'affiche et démarre ; sans JS, le lien ouvre la vidéo sur YouTube.
// Un seul lecteur embarqué coûte ~1 Mo de script : on ne le paie que pour la vidéo qu'on regarde.
//
// Une vidéo programmée reste cachée jusqu'à sa mise en ligne : le serveur trie à l'heure du build
// (`buildNow`), puis le navigateur refait le tri à l'heure réelle, si bien qu'un Short publié à 18h
// apparaît sans attendre le déploiement suivant.
//
// Depuis HQ-152 (2026-12-31), une vidéo en ligne au build a sa page /videos/<id> : sa carte y mène
// (`pagesAt`), et c'est là qu'elle se lit. Une vidéo sortie depuis le dernier build n'a pas encore
// de page : sa carte garde le lecteur sur place décrit ci-dessus.

import { useEffect, useId, useState } from "react";
import type { Video } from "@/lib/videos";
import { SocialIcon, type SocialKey } from "@/components/SocialIcons";

type Social = { key: SocialKey; label: string; href: string };

const NEW_FOR_MS = 7 * 86_400_000;

let warmed = false;
function warm() {
  if (warmed) return;
  warmed = true;
  for (const href of ["https://www.youtube-nocookie.com", "https://www.google.com"]) {
    const l = document.createElement("link");
    l.rel = "preconnect";
    l.href = href;
    document.head.append(l);
  }
}

const watchUrl = (v: Video) => (v.kind === "short" ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`);

function VideoCard({ v, isNew, hasPage }: { v: Video; isNew: boolean; hasPage: boolean }) {
  const [playing, setPlaying] = useState(false);
  const ratio = v.kind === "short" ? "aspect-[9/16]" : "aspect-video";
  const linkClass = "absolute inset-0 block focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";
  const face = (
    <>
      {v.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={v.poster}
          alt=""
          width={v.kind === "short" ? 405 : 960}
          height={v.kind === "short" ? 720 : 540}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <span className="flex h-full w-full items-center bg-gradient-to-br from-[#4F46E5] via-[#7C3AED] to-[#DB2777] p-4 text-left text-lg font-extrabold leading-snug text-white">
          {v.title}
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" aria-hidden />
      <span className="absolute left-2.5 top-2.5 flex gap-1.5" aria-hidden>
        <span className="rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
          {v.kind === "short" ? "Short" : "Vidéo"}
        </span>
        {isNew && <span className="rounded-full bg-[var(--accent-pink)] px-2 py-0.5 text-[11px] font-semibold text-white">Nouveau</span>}
      </span>
      <span
        className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#E11D48] shadow-lg transition-transform duration-200 group-hover:scale-110"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </>
  );
  return (
    <figure className="group">
      <div className={`relative ${ratio} overflow-hidden rounded-2xl bg-[#1E1B4B] shadow-md ring-1 ring-black/5`}>
        {hasPage ? (
          <a href={`/videos/${v.id}`} aria-label={`Voir la vidéo : ${v.title}`} className={linkClass}>
            {face}
          </a>
        ) : playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`}
            title={v.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <a
            href={watchUrl(v)}
            target="_blank"
            rel="noopener"
            onClick={(e) => {
              e.preventDefault();
              setPlaying(true);
            }}
            onPointerEnter={warm}
            onFocus={warm}
            aria-label={`Lire la vidéo : ${v.title}`}
            className={linkClass}
          >
            {face}
          </a>
        )}
      </div>
      <figcaption className="mt-2 text-sm font-semibold leading-snug text-[var(--text-primary)]">{v.title}</figcaption>
    </figure>
  );
}

export function FollowLinks({ socials, className = "", compact = false }: { socials: readonly Social[]; className?: string; compact?: boolean }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {socials.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="me noopener"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-sm ring-1 ring-black/10 transition-colors hover:bg-[var(--accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <SocialIcon name={s.key} />
            <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function VideoShelf({
  videos,
  buildNow,
  pagesAt,
  heading,
  intro,
  socials,
  band = "band-pink",
  max,
  moreHref,
}: {
  videos: Video[];
  buildNow: string;
  /** Les vidéos en ligne à cet instant ont une page /videos/<id> ; sans lui, aucune carte n'y mène. */
  pagesAt?: string;
  heading: string;
  intro?: string;
  socials: readonly Social[];
  band?: string;
  max?: number;
  moreHref?: string;
}) {
  const headingId = useId();
  const [now, setNow] = useState(buildNow);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'heure réelle n'existe qu'après l'hydratation
    setNow(new Date().toISOString());
  }, []);
  const live = videos.filter((v) => v.live <= now).slice(0, max);
  if (live.length === 0) return null;
  const nowMs = Date.parse(now);
  const longs = live.filter((v) => v.kind === "long");
  const shorts = live.filter((v) => v.kind === "short");
  const isNew = (v: Video) => nowMs - Date.parse(v.live) < NEW_FOR_MS;
  const hasPage = (v: Video) => pagesAt !== undefined && v.live <= pagesAt;
  return (
    <section className={`band ${band} py-10 sm:py-14`} aria-labelledby={headingId}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-pink)]">En vidéo</p>
            <h2 id={headingId} className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">{heading}</h2>
            {intro && <p className="mt-1 text-sm text-[var(--text-secondary)]">{intro}</p>}
          </div>
          {socials.length > 0 && <FollowLinks socials={socials} compact />}
        </div>
        {longs.map((v) => (
          <div key={v.id} className="mb-6 max-w-3xl">
            <VideoCard v={v} isNew={isNew(v)} hasPage={hasPage(v)} />
          </div>
        ))}
        {shorts.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {shorts.map((v) => (
              <VideoCard key={v.id} v={v} isNew={isNew(v)} hasPage={hasPage(v)} />
            ))}
          </div>
        )}
        {moreHref && (
          <p className="mt-6 text-center">
            <a href={moreHref} className="inline-flex min-h-10 items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]">
              Toutes nos vidéos →
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
