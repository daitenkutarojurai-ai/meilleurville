// Liste d'événements relevés sur OpenAgenda (`lib/city-agenda-feed.ts`), sur
// l'agenda d'une ville et sur /actualites. Composant serveur, zéro JS.
//
// Rien n'est rédigé : titre, date, lieu et tarif sont ceux de la fiche, et le
// titre y renvoie. Pas de JSON-LD `Event` ici : ce sont des listes, et la page
// de l'événement est celle d'OpenAgenda.

import { CalendarRange, ExternalLink, MapPin, Ticket } from "lucide-react";
import Link from "@/components/AppLink";
import { ExternalAnchor } from "@/components/ExternalAnchor";
import { eventDateBadge, todayParis } from "@/lib/city-events";
import {
  AGENDA_DATASET_URL,
  AGENDA_KIND_LABEL,
  AGENDA_REFRESHED_AT,
  agendaDateLabel,
  agendaPriceLabel,
  type AgendaEvent,
} from "@/lib/city-agenda-feed";

// Mêmes tuiles que `CityEvents` : extrémités ≥ 4,5:1 sur du texte blanc.
const DATE_TILES = ["grad-head-0", "grad-head-5", "grad-head-4"] as const;

export function AgendaFeed({
  events,
  now,
}: {
  events: Array<AgendaEvent & { city?: { slug: string; name: string } }>;
  now?: Date;
}) {
  const today = todayParis(now ?? new Date());
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {events.map((e, i) => {
        const badge = eventDateBadge({ start: e.start }, "fr");
        const price = agendaPriceLabel(e);
        return (
          <li
            key={e.id}
            className="flex min-w-0 gap-3 rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]"
          >
            <div
              className={`${DATE_TILES[i % DATE_TILES.length]} flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl text-center leading-none`}
              aria-hidden="true"
            >
              {e.start < today ? (
                // Déjà commencé : le jour d'ouverture n'aide personne à venir.
                <CalendarRange className="h-6 w-6" />
              ) : (
                <>
                  <span className="text-xl font-bold">{badge.day}</span>
                  <span className="mt-1 text-[0.65rem] uppercase tracking-wide">{badge.month}</span>
                </>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--accent)] first-letter:uppercase">
                {agendaDateLabel(e, now)}
              </p>
              <h3 className="mt-0.5 font-semibold leading-snug text-[var(--text-primary)] break-words">
                <ExternalAnchor href={e.url} target="_blank" rel="nofollow noopener" className="hover:underline">
                  {e.title}
                  <ExternalLink className="ml-1 inline h-3 w-3 text-[var(--text-tertiary)]" aria-hidden="true" />
                </ExternalAnchor>
              </h3>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-[var(--text-secondary)]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {e.city && (
                    <>
                      <Link href={`/villes/${e.city.slug}/agenda`} className="font-semibold text-[var(--accent)] hover:underline">
                        {e.city.name}
                      </Link>
                      {" · "}
                    </>
                  )}
                  {e.venue}
                </span>
              </p>
              {(price || e.label) && (
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  {e.label && (
                    <span className="rounded-full bg-[var(--band-indigo)] px-2 py-0.5 font-semibold text-[#4338CA]">
                      {AGENDA_KIND_LABEL[e.kind]}
                    </span>
                  )}
                  {price && (
                    <span className="inline-flex items-center gap-1">
                      <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                      {price}
                    </span>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const frDay = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** D'où viennent ces lignes, et quand elles ont été relevées. */
export function AgendaSourceLine({ on = AGENDA_REFRESHED_AT, className = "" }: { on?: string | null; className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-[var(--text-tertiary)] ${className}`}>
      Source :{" "}
      <ExternalAnchor href={AGENDA_DATASET_URL} target="_blank" rel="nofollow noopener" className="underline">
        OpenAgenda
      </ExternalAnchor>
      , Licence Ouverte{on ? `, relevé du ${frDay(on)}` : ""}. Titres mis en forme ; dates, lieux et tarifs viennent
      des fiches publiées par l&apos;organisateur ou les billetteries : ouvrez la fiche avant de vous déplacer.
    </p>
  );
}
