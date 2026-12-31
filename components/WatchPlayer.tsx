"use client";

// Lecteur de la page /videos/<id> (HQ-152). Rien ne part vers YouTube avant le clic : la page montre
// l'affiche servie par le site, et le lecteur youtube-nocookie ne remplace l'affiche qu'à la demande.
// L'affiche est un lien vers YouTube, donc la vidéo reste joignable sans JavaScript, et le lien se
// commande au clavier (Tab, puis Entrée ou Espace). Une fois le lecteur chargé, le focus y passe.
// Pas de préconnexion au survol ici : avant le clic, la page ne contacte pas YouTube du tout.

import { useEffect, useRef, useState } from "react";

export function WatchPlayer({
  id,
  title,
  kind,
  poster,
  youtubeHref,
}: {
  id: string;
  title: string;
  kind: "short" | "long";
  poster: string | null;
  youtubeHref: string;
}) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);

  const short = kind === "short";
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-[#1E1B4B] shadow-[0_18px_40px_-20px_rgba(79,70,229,0.7)] ring-1 ring-black/5 ${
        short ? "mx-auto aspect-[9/16] w-full max-w-[22rem]" : "aspect-video w-full"
      }`}
    >
      {playing ? (
        <iframe
          ref={frame}
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <a
          href={youtubeHref}
          target="_blank"
          rel="noopener"
          role="button"
          onClick={(e) => {
            e.preventDefault();
            setPlaying(true);
          }}
          onKeyDown={(e) => {
            if (e.key === " ") {
              e.preventDefault();
              setPlaying(true);
            }
          }}
          aria-label={`Lire la vidéo : ${title}`}
          className="group absolute inset-0 block focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--accent-pink)]"
        >
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={poster}
              alt=""
              width={short ? 405 : 960}
              height={short ? 720 : 540}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center bg-gradient-to-br from-[#4F46E5] via-[#7C3AED] to-[#DB2777] p-6 text-left text-2xl font-extrabold leading-snug text-white">
              {title}
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
          <span
            className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#E11D48] shadow-lg transition-transform duration-200 group-hover:scale-110"
            aria-hidden
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </span>
          <span className="absolute inset-x-0 bottom-4 text-center text-sm font-semibold text-white" aria-hidden>
            Lire la vidéo
          </span>
        </a>
      )}
    </div>
  );
}
