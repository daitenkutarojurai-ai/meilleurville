"use client";

/**
 * Proposition d'e-mail au moment où elle sert : l'alerte d'une ville juste après l'avoir notée, la
 * lettre du dimanche après une comparaison. Un seul bloc dans la page, ni fenêtre ni bandeau.
 * Chaque proposition n'est montrée qu'une fois par navigateur ; la fermer ou s'inscrire coupe les
 * deux. Rien dans le HTML statique.
 * Points d'entrée du Worker : /api/alertes/subscribe et /api/newsletter (double confirmation).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Loader2, Mail, X } from "lucide-react";

type Kind = "alert" | "letter";
const SEEN = (kind: Kind) => `mvi:offer-seen:${kind}`;
const CLOSED = "mvi:offer-closed";

function mark(key: string) {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* stockage indisponible */
  }
}

// Décidé une fois par page : marquer la proposition comme vue ne doit pas la faire disparaître
// pendant que le visiteur la lit.
const decided: Partial<Record<Kind, boolean>> = {};
function canOffer(kind: Kind): boolean {
  if (decided[kind] === undefined) {
    try {
      decided[kind] = !localStorage.getItem(CLOSED) && !localStorage.getItem(SEEN(kind));
    } catch {
      decided[kind] = false; // sans mémoire, on ne peut pas promettre « une seule fois »
    }
  }
  return decided[kind];
}
const noSubscribe = () => () => {};

export function useCanOffer(kind: Kind): boolean {
  return useSyncExternalStore(noSubscribe, () => canOffer(kind), () => false);
}

type Props = { locale?: "fr" | "en"; className?: string } & (
  | { kind: "alert"; citySlug: string; cityName: string }
  | { kind: "letter" }
);

export function EmailOffer(props: Props) {
  const { kind, locale = "fr", className = "" } = props;
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const allowed = useCanOffer(kind);
  const [closed, setClosed] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const visible = allowed && !closed;

  // « Vue » veut dire entrée à l'écran, pas simplement présente en bas de page.
  useEffect(() => {
    const el = ref.current;
    if (!visible || !el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      mark(SEEN(kind));
      io.disconnect();
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [visible, kind]);

  if (!visible) return null;

  function close() {
    mark(CLOSED);
    setClosed(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError(null);
    const failed = t("Envoi impossible, réessayez dans un instant.", "Could not send, please try again in a moment.");
    try {
      const [url, body] =
        props.kind === "alert"
          ? ["/api/alertes/subscribe", { email: email.trim(), citySlug: props.citySlug, types: ["score", "comments"], locale }]
          : ["/api/newsletter", { email: email.trim(), locale }];
      const res = await fetch(url as string, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        mark(CLOSED);
        setState("sent");
        return;
      }
      const j: { error?: string } = await res.json().catch(() => ({}));
      // Les messages du Worker sont en français.
      setError(locale === "fr" && j.error ? j.error : failed);
    } catch {
      setError(failed);
    }
    setState("idle");
  }

  const title =
    props.kind === "alert"
      ? t(`Suivre ${props.cityName} par e-mail`, `Follow ${props.cityName} by email`)
      : t("Encore en train de choisir ?", "Still choosing?");
  const text =
    props.kind === "alert"
      ? t(
          `Un message quand un habitant publie un avis sur ${props.cityName} ou quand sa note change, une fois par semaine au plus.`,
          `One message when a resident posts a review of ${props.cityName} or its score changes, once a week at most.`,
        )
      : t(
          "Notre lettre du dimanche : une ville, un classement et un guide à lire.",
          "Our Sunday letter: two cities worth a look and a quiz to find yours.",
        );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={title}
      className={`relative rounded-2xl bg-white p-4 text-left ring-1 ring-[#C7D2FE] shadow-[0_14px_34px_-24px_rgba(79,70,229,0.6)] sm:p-5 ${className}`}
    >
      {state === "sent" ? (
        <p role="status" className="text-sm text-[var(--text-primary)]">
          <strong>{t("Presque fini.", "Almost done.")}</strong>{" "}
          {t(
            "Ouvrez l'e-mail de confirmation et cliquez sur le lien. Pas reçu ? Regardez dans les indésirables.",
            "Open the confirmation email and click the link. Nothing yet? Check your spam folder.",
          )}
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={close}
            aria-label={t("Ne plus proposer", "Don't offer this again")}
            className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          <p className="flex items-center gap-2 pr-10 text-base font-bold text-[var(--text-primary)]">
            <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden /> {title}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{text}</p>
          <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("votre@email.fr", "you@email.com")}
              aria-label={t("Votre adresse e-mail", "Your email address")}
              // text-base : sous 16 px, iOS zoome sur le champ.
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-white px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30"
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              {props.kind === "alert" ? t("Me prévenir", "Notify me") : t("Recevoir la lettre", "Get the letter")}
            </button>
          </form>
          {error ? <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p> : null}
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {t("Désinscription en un clic dans chaque e-mail.", "One-click unsubscribe in every email.")}
          </p>
        </>
      )}
    </div>
  );
}
