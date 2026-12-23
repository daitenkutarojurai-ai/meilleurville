// Fin d'une page de comparaison : une seule suite. Le lecteur a le verdict et vient de voir les
// deux villes ; la question suivante est « où, dans la ville ? ». Composant serveur, zéro JS.
import Link from "@/components/AppLink";

type Side = { slug: string; name: string; scores: { global: number } };

export function PairNextStep({ cities, locale = "fr" }: { cities: Side[]; locale?: "fr" | "en" }) {
  const en = locale === "en";
  const ranked = [...cities].sort((a, b) => b.scores.global - a.scores.global);
  const lead = ranked[0].scores.global > ranked[1].scores.global ? ranked[0] : null;
  // Trois villes : les deux premières peuvent être à égalité devant la troisième.
  const allLevel = ranked.every((c) => c.scores.global === ranked[0].scores.global);
  const tied = ranked.filter((c) => c.scores.global === ranked[0].scores.global).map((c) => c.name);
  const href = (slug: string) => (en ? `/cities/${slug}/neighbourhoods` : `/villes/${slug}/quartiers`);

  return (
    <section className="band band-bold py-10 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-4 px-4 text-center sm:px-6">
        <h2 className="text-xl font-bold sm:text-2xl">
          {en ? "Next: which neighbourhood?" : "Et maintenant, quel quartier ?"}
        </h2>
        <p className="text-base text-white/90">
          {lead
            ? en
              ? `${lead.name} leads on the overall score, but daily life depends on the area you pick.`
              : `${lead.name} est devant au score global, mais le quotidien dépend du quartier où vous vous installez.`
            : allLevel
              ? en
                ? "The overall scores are level: the area you pick may settle it."
                : "Les scores globaux sont à égalité : le quartier peut faire la différence."
              : en
                ? `${tied.join(" and ")} are level at the top on the overall score: the area you pick may settle it.`
                : `${tied.join(" et ")} sont à égalité en tête au score global : le quartier peut faire la différence.`}
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          {ranked.map((c) => (
            <Link
              key={c.slug}
              href={href(c.slug)}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#4338CA] shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {en ? `${c.name} neighbourhoods` : `Quartiers : ${c.name}`}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
