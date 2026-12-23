import { ExternalLink, Ticket } from "lucide-react";
import Link from "@/components/AppLink";
import { tiqetsOffer } from "@/lib/tiqets";

/**
 * Billets de visites Tiqets pour une ville. Ne rend rien là où Tiqets ne vend rien.
 * Même règle que `PartnerOffers` : « lien partenaire » visible et `rel="sponsored"`.
 */
export function TicketOffer({ citySlug, cityName, placement }: { citySlug: string; cityName: string; placement: "guide" | "vacances" }) {
  const offer = tiqetsOffer(citySlug, placement);
  if (!offer) return null;

  return (
    <aside aria-label={`Réserver une visite : ${cityName}`} className="rounded-2xl bg-white p-5 ring-1 ring-[#C7D2FE] shadow-[0_12px_30px_-18px_rgba(79,70,229,0.55)]">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
        <Ticket className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden /> Réserver une visite
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Billets en ligne sur Tiqets : {offer.examples}.
      </p>
      <a
        href={offer.href}
        target="_blank"
        rel="sponsored noopener"
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
      >
        <span>
          Voir les billets : {cityName} <span className="font-normal">· lien partenaire</span>
        </span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
      </a>
      <p className="mt-3 text-xs text-[var(--text-secondary)]">
        Nous touchons une commission si vous réservez via ce lien, sans surcoût pour vous.{" "}
        <Link href="/mentions-legales#affiliation" className="underline hover:text-[var(--accent)]">
          En savoir plus
        </Link>
      </p>
    </aside>
  );
}
