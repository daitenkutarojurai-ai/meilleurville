import Link from "@/components/AppLink";
import { EmojiBadge, toneFor } from "@/components/EmojiBadge";
import { articleDate, articlePath } from "@/lib/articles";
import { KIND_LABEL, type Article } from "@/lib/articles/types";

/** Carte d'un article de /actualites : le chiffre d'abord, puis le titre et la date. */
export function ArticleCard({ article: a, lead = false }: { article: Article; lead?: boolean }) {
  return (
    <Link
      href={articlePath(a)}
      className="group flex h-full flex-col rounded-2xl bg-white p-5 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-18px_rgba(79,70,229,0.7)]"
    >
      <div className="flex items-center gap-3">
        <EmojiBadge emoji={a.emoji} tone={toneFor(a.slug)} size="md" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-[#4338CA]">{KIND_LABEL[a.kind]}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            <time dateTime={a.publishedAt}>{articleDate(a.publishedAt)}</time>
          </p>
        </div>
      </div>
      <p className={`mt-3 font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent)] ${lead ? "text-xl sm:text-2xl" : "text-lg"}`}>
        {a.title}
      </p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        <span className="font-black gradient-text">{a.figure.value}</span> {a.figure.label}
      </p>
      {lead && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">{a.lead}</p>}
      <span className="mt-auto pt-3 text-sm font-semibold text-[var(--accent)]">Lire et réagir →</span>
    </Link>
  );
}
