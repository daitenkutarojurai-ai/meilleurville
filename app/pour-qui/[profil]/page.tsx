import type { Metadata } from "next";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  PROFILE_PAGES,
  getProfile,
  rankByProfile,
} from "@/lib/profile-pages";
import { CITIES_LIGHT } from "@/lib/cities-light";
import { scoreColor } from "@/lib/utils";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_COUNT } from "@/lib/site-stats";
import { profilePageAlternates } from "@/lib/profile-page-twins";
import { clampMeta } from "@/lib/brand";
import { fr1 } from "@/lib/serp-lead";

// ISR Reads optimization: pure SSG (no Vercel Data Cache layer).
// revalidate=false → page built once at deploy, served from static edge cache.
export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ profil: string }> };

export function generateStaticParams() {
  return PROFILE_PAGES.map((p) => ({ profil: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { profil } = await params;
  const p = getProfile(profil);
  if (!p) return {};
  return {
    title: p.metaTitle,
    description: clampMeta(p.metaDescription),
    alternates: profilePageAlternates(profil),
    openGraph: { title: p.metaTitle, description: p.metaDescription, images: ["/opengraph-image"] },
  };
}

export default async function ProfilePage({ params }: Props) {
  const { profil } = await params;
  const profile = getProfile(profil);
  if (!profile) notFound();

  const top = rankByProfile(profile, CITIES_LIGHT, 20);
  const others = PROFILE_PAGES.filter((p) => p.slug !== profile.slug);

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";
  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Pour qui", path: "/pour-qui" },
    { name: profile.label, path: `/pour-qui/${profil}` },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: profile.metaTitle,
            description: profile.metaDescription,
            itemListElement: top.slice(0, 10).map((row, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: row.city.name,
              url: `${BASE_URL}/villes/${row.city.slug}`,
            })),
          }),
        }}
      />
      <Navbar />

      <section className="bg-[var(--bg-surface)] border-b border-[var(--border)] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Badge variant="accent" className="mb-3">
            <Link href="/pour-qui" className="hover:underline">
              ← Tous les profils
            </Link>
          </Badge>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl" aria-hidden>
              {profile.emoji}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Pour {profile.label.toLowerCase()}
            </h1>
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">{profile.intro}</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
        {/* Top 20 */}
        <section>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
            Top 20 villes — {profile.label}
          </h2>
          <ol className="space-y-2">
            {top.map((row, i) => (
              <li key={row.city.slug}>
                <Link
                  href={`/villes/${row.city.slug}`}
                  className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--accent)]/40 transition-all"
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono-data text-sm text-[var(--text-tertiary)] w-8 flex-shrink-0">
                      #{i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="font-semibold text-[var(--text-primary)] block truncate">
                        {row.city.name}
                      </span>
                      <span className="block text-xs text-[var(--text-tertiary)] truncate">
                        {row.city.region} · {row.reason}
                      </span>
                    </span>
                  </span>
                  <span className="flex-shrink-0">
                    <span className={`font-mono-data font-bold ${scoreColor(row.score)}`}>
                      {fr1(row.score)}
                    </span>
                    <span className="text-[10px] text-[var(--text-tertiary)]"> /10</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Methodology */}
        <Card>
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Pondération</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
            Score = moyenne pondérée des axes ci-dessous, sur les {CITIES_COUNT} villes du site.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {Object.entries(profile.weights).map(([key, w]) => (
              <li key={key} className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                {key} × {w}
              </li>
            ))}
          </ul>
        </Card>

        {/* Greenery counterpart — visible for profiles where daily accessible
            green space carries most weight (families, retirees, remote workers,
            reduced mobility). Complements the top-20 with the red-flag pendant. */}
        {["familles-avec-enfants", "jeunes-parents", "familles-avec-ados", "retraites", "futurs-retraites", "teletravailleurs", "mobilite-reduite"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — verdure quotidienne
            </h3>
            <Link href="/red-flags/villes-manque-de-verdure" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🌵</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où la verdure quotidienne manque cruellement
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Avant de valider un déménagement, croisez le top ci-dessus avec les
                      bassins urbains ≥ 30 000 hab. dont le score nature tombe à 5/10 ou
                      moins — parc à 25 min de marche, ceinture forestière à 40 km,
                      densité étouffante. Une carte pour éviter que la promesse
                      « lumière traversante » ne cache un quotidien 100 % minéral.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Car-free counterpart — visible for the profiles whose weighting puts
            mobility ahead of surface area (no licence, urban cyclists, students,
            fresh graduates). Positive companion, not a red flag: it names the
            cities where the network makes the licence optional. */}
        {["sans-voiture", "cyclistes-urbains", "etudiants", "jeunes-diplomes"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le classement complémentaire — vivre sans permis
            </h3>
            <Link href="/classements/sans-voiture" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🚲</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes françaises où le réseau rend la voiture facultative
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus pondère plusieurs axes à la fois ; celui-ci ne regarde
                      que la mobilité quotidienne — tram, métro, RER, densité piétonne — et
                      pénalise les communes trop petites pour porter autre chose qu&apos;une
                      offre TER intermittente. Les villes en tête y sont données à égalité
                      plutôt que numérotées, parce que le score ne les départage pas.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Evening-return counterpart — solo-femme weights `securiteFemmeSeule`
            at 3.0, so the ranking below is literally its cardinal criterion read
            alone; celibataires names that profile in its own intro to say where
            it stops. Both audiences arrive at the same practical question. */}
        {["solo-femme", "celibataires"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le classement complémentaire : sécurité et transports
            </h3>
            <Link href="/classements/securite-femme-seule" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>👤</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Sécurité pour une femme seule : notre estimation ville par ville
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus pondère plusieurs axes à la fois ; celui-ci n&apos;en
                      retient que deux : la note de sécurité de la ville, qui domine, et sa desserte
                      en transports. C&apos;est une estimation à partir de notes existantes, pas une
                      mesure des violences faites aux femmes : la page le dit avant de citer le
                      moindre rang.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Family counterpart — les quatre profils de famille. ⚠️ Leurs
            pondérations ne sont PAS toutes bâties sur écoles + sécurité +
            nature, contrairement à ce que disait ce commentaire avant le
            2026-09-04 : mesuré sur `PROFILE_PAGES`, `jeunes-parents` ne pondère
            pas `schools` du tout (safety 2, nature 2, qualiteAir 2, famille 2)
            et `familles-monoparentales` ne pondère pas `nature` (cost 2,5,
            safety 2, schools 2, transport 1,5). Ce qui les réunit ici est le
            sujet, pas la formule — et c'est justement pour ça que le renvoi a
            un intérêt. Le classement propriétaire, lui, lit bien ces trois axes
            seuls et retranche une pénalité aux villes les plus chères
            (`famille` dans `lib/owner-scores.ts` : moyenne schools + safety +
            nature, − 0,5 si cost < 4, `cost` étant orienté 10 = abordable) ;
            l'officiel /classements/famille ajoute coût et transport
            (schools 3, safety 2,5, nature 2, cost 1,5, transport 1), d'où un
            haut de tableau qui tire vers les métropoles bien desservies.
            Les deux formules citées sont vérifiées par exécution. */}
        {["familles-avec-enfants", "jeunes-parents", "familles-nombreuses", "familles-monoparentales"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le classement complémentaire — quand le prix pèse dans l&apos;équation familiale
            </h3>
            <Link href="/classements/famille-proprietaire" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>👨‍👩‍👧</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Élever des enfants sans que le loyer décide de tout
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus pondère l&apos;ensemble des axes du profil ; celui-ci n&apos;en
                      retient que trois — écoles, sécurité, nature — et retranche une pénalité aux
                      villes les plus chères. Le résultat n&apos;est pas le même palmarès en plus
                      court : il déplace le haut de tableau des métropoles vers des communes
                      moyennes, et donne ses ex æquo par paliers plutôt qu&apos;en rangs fabriqués.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Pendant santé — retraite longue : où les très âgés sont nombreux et l'offre de généralistes faible. */}
        {["retraites", "futurs-retraites"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — vieillir loin des soins
            </h3>
            <Link href="/red-flags/villes-vieillir-loin-des-soins" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🩺</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où l&apos;on vieillit loin des soins
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Une ville agréable à 65 ans peut être mal armée à 85. Croisez le top
                      ci-dessus avec les communes où les très âgés sont déjà nombreux et où
                      l&apos;accès aux généralistes est sous la moyenne nationale.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Heating counterpart — visible for profiles whose budget is most
            exposed to a winter heating bill (fixed pension, single income,
            rural neo-installés, primo-accédants qui découvrent la facture
            de leur DPE E-F). Complements the top-20 with the red-flag pendant. */}
        {["retraites", "futurs-retraites", "primo-accedants", "neo-ruraux", "familles-monoparentales"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — facture chauffage
            </h3>
            <Link href="/red-flags/villes-chauffage-hivernal-couteux" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🥶</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où le chauffage hivernal pèse le plus sur le salaire local
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Avant de signer, croisez le top ci-dessus avec la facture ADEME
                      moyenne d&apos;un T2 (zone climatique H1a-b-c, correction altitude)
                      rapportée au salaire net médian départemental. Certaines villes
                      approchent les 7-8 % du salaire — seuil de précarité énergétique
                      qui ne se voit ni sur l&apos;annonce ni sur la photo de mai.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Summer-heat counterpart — visible for profiles where a hot summer
            is a real health / lifestyle blocker: anti-canicule (obviously),
            asthmatiques (chaleur + ozone), jeunes parents (nourrissons),
            retraités et futurs retraités (surmortalité canicule > 65 ans).
            Complète le top-20 par le pendant à éviter côté villes séduisantes
            mais étouffantes en juillet-août. */}
        {["anti-canicule", "asthmatiques-allergiques", "jeunes-parents", "retraites", "futurs-retraites"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — étés étouffants
            </h3>
            <Link href="/red-flags/villes-belles-invivables-ete" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🥵</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes belles… mais invivables l&apos;été
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Avant d&apos;acheter à Nice, Aix-en-Provence, Avignon ou
                      Perpignan, croisez le top ci-dessus avec le classement
                      des villes au cadre de vie annuel séduisant (≥ 6,5/10)
                      mais dont l&apos;été bascule vite — juillet ≥ 27 °C,
                      climatisation absente en location, saturation
                      touristique amplifiée par la chaleur.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Crèche counterpart — visible for profiles où la place de crèche 0-3
            ans devient un goulot d'étranglement pratique : jeunes parents (par
            définition), familles avec enfants (fratrie qui arrive), familles
            nombreuses (2 à 3 places à sécuriser en même temps) et
            monoparentales (un seul revenu = impossible d'absorber 1 500 €/mois
            de crèche privée non conventionnée). Complète le top-20 par le
            pendant à éviter côté zones tendues Onape (Île-de-France dense,
            PACA littorale, DROM). */}
        {["jeunes-parents", "familles-avec-enfants", "familles-nombreuses", "familles-monoparentales"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — accès crèche
            </h3>
            <Link href="/red-flags/villes-manque-de-creches" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🍼</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où la place de crèche 0-3 ans devient un vrai goulot
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Avant de valider un déménagement Paris intra-muros, Petite
                      Couronne, Riviera ou DROM, croisez le top ci-dessus avec le
                      classement des{" "}
                      <span className="underline">bassins où l&apos;offre publique
                      Onape est structurellement sous-dimensionnée</span>{" "}— listes
                      fermées en janvier pour la rentrée suivante, délai 6 à 18 mois,
                      report sur crèche privée non conventionnée à 1 200-1 700 €
                      nets. Un critère qui n&apos;apparaît ni sur l&apos;annonce ni
                      dans le score global.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Pendant « après le bac » — familles avec enfants ou ados : l'école
            du quartier ne dit rien de l'offre post-bac de la commune. */}
        {["familles-avec-enfants", "familles-avec-ados"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à éviter — après le bac
            </h3>
            <Link href="/red-flags/villes-sans-enseignement-superieur" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🎓</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où les enfants devront partir étudier ailleurs
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Une bonne école et un bon collège ne disent rien de la suite :
                      croisez le top ci-dessus avec le classement des{" "}
                      <span className="underline">grandes communes sans université
                      ni école d&apos;ingénieur</span>, là où chaque bachelier devra
                      loger ailleurs.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Parent-solo national hub — visible only for the single-parent
            profile. The ranking here re-weights the axes for a lone
            income + lone driver (coût 0,30 · transports 0,20 · écoles 0,25
            · sécurité 0,25) — même pondération que le profil
            « single-parent » de City Match, mais pré-calculée sur les 540
            villes ≥ 20 000 hab. avec seuil de revenu T3 estimé par ville. */}
        {profile.slug === "familles-monoparentales" && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Classement dédié — vie de parent solo
            </h3>
            <Link href="/parent-solo" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🧑‍🍼</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Parent solo : les villes qui tiennent en 2027
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus applique les pondérations « familles
                      monoparentales » sur les 8 axes du site. Pour une lecture
                      plus resserrée sur les 4 axes cruciaux quand on est seul·e
                      à conduire, seul·e à gagner et seul·e à porter la charge —
                      coût, transports, écoles, sécurité — voyez le{" "}
                      <span className="underline">classement dédié parent solo</span>,
                      qui affiche aussi le loyer T3 moyen et le seuil de
                      revenu net mensuel minimum estimé par ville.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Poverty-rate counterpart — visible for the two profiles that shop on
            price per m² and therefore land, by construction, on the cheapest
            bassins. The Filosofi rate is the one measured figure that explains
            a price gap the listing describes as « quartier en reconversion ». */}
        {["primo-accedants", "investisseurs-locatifs"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le pendant à vérifier — tissu social du bassin
            </h3>
            <Link href="/red-flags/villes-pauvrete-elevee" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>💸</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes où la pauvreté monétaire pèse au quotidien
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Chercher d&apos;abord le prix au m² conduit mécaniquement vers les
                      bassins les moins chers — et l&apos;écart de prix a une contrepartie
                      mesurée. Ce classement retient les communes ≥ 20 000 hab. dont le
                      taux de pauvreté Insee Filosofi 2021 dépasse 22 %, contre 14,4 % de
                      moyenne nationale. Ni verdict sur les habitants ni pronostic de
                      trajectoire : le chiffre qui structure la carte scolaire, le
                      commerce de proximité et la solvabilité du parc locatif.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Mountain counterpart — visible for the three profiles that come
            closest to the same terrain without ever weighting `mountainProximity`
            (checked against PROFILE_PAGES: nature 3.0 for plein-air,
            coastalProximity 3.0 for littoral, sportLeisure 3.0 for sportifs).
            The mountain profile's own intro names the first two to say where it
            stops; the third measures facilities and clubs, not relief. */}
        {["amateurs-de-plein-air", "amateurs-de-littoral", "sportifs"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand c&apos;est le relief qui décide
            </h3>
            <Link href="/pour-qui/amateurs-de-montagne" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🏔️</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Vivre au pied d&apos;un massif, pas y monter le week-end
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus ne pondère la montagne qu&apos;indirectement : elle
                      compte au même titre que les forêts, les lacs, la mer ou les
                      équipements municipaux, donc une ville de plaine bien dotée peut
                      devancer une ville de piémont. Les{" "}
                      <span className="underline">villes où le relief commence au bout de la rue</span>{" "}
                      repartent d&apos;une seule mesure, la distance au massif le plus
                      proche, puis y ajoutent la fraîcheur d&apos;été et la desserte
                      hivernale. La distance est calculée à vol d&apos;oiseau depuis la
                      porte d&apos;entrée basse du massif et non depuis un sommet : elle
                      sous-évalue le temps de route réel, et vaut zéro dans les DROM, dont
                      aucun massif ne figure dans la table.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Coastal counterpart — the mirror of the mountain block above, for the
            three profiles that come closest to the same terrain without ever
            weighting `coastalProximity`. Measured on PROFILE_PAGES:
            `amateurs-de-littoral` is the ONLY one of the 36 profiles that
            weights it at all (3.0, its cardinal), and these three weight it at
            zero — mountainProximity 3.0, nature 3.0 and canicule 3.0
            respectively. The littoral profile's own intro names « amateurs de
            plein air » and « anti-canicule » to say where it stops; the
            mountain profile's intro names littoral for the same reason. */}
        {["amateurs-de-montagne", "amateurs-de-plein-air", "anti-canicule"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand c&apos;est la mer qui décide
            </h3>
            <Link href="/pour-qui/amateurs-de-littoral" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🌊</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Se baigner en rentrant du bureau, pas descendre à la mer en août
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus ne pondère pas la mer pour elle-même : elle compte
                      au mieux dans un axe nature où forêts, lacs et relief pèsent
                      autant, si bien qu&apos;une ville intérieure bien dotée peut devancer
                      un port. Les{" "}
                      <span className="underline">villes où le rivage est un trajet quotidien</span>{" "}
                      repartent d&apos;une seule mesure, la distance à la côte, puis y
                      ajoutent la résistance canicule, parce qu&apos;un été atlantique et un été
                      méditerranéen ne se vivent pas pareil à l&apos;année, puis la
                      qualité de l&apos;air, que la brise nettoie sauf à proximité
                      industrialo-portuaire. La distance vise une courte liste de ports de
                      référence et non le trait de côte : elle surestime
                      l&apos;éloignement d&apos;un bourg côtier installé loin d&apos;eux, et
                      laisse hors barème la Corse et les DROM, pourtant entièrement
                      littoraux.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Coastal counterpart — visible only for the littoral profile */}
        {profile.slug === "amateurs-de-littoral" && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              L&apos;autre versant de la vie littorale
            </h3>
            <Link href="/red-flags/villes-erosion-cotiere" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🌊</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Villes du littoral en péril côtier — érosion & submersion
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Avant d&apos;acheter à Soulac, Lacanau, La Faute-sur-Mer ou au pied
                      des falaises d&apos;Étretat, croisez le top littoral avec l&apos;indicateur
                      national d&apos;érosion (BRGM TRAIT) et les projections GIEC AR6.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Outdoor counterpart — visible for the three profiles that come
            closest to the same reader without ever putting the seed's `nature`
            axis first. Checked against PROFILE_PAGES: `amateurs-de-plein-air`
            is the ONLY one of the 36 that weights nature at 3.0, and it is its
            sole cardinal; these three keep nature in second rank behind another
            axis entirely (sportLeisure 3.0, cost 3.0 and qualiteAir 3.0
            respectively, against nature at 1.5, 2.5 and 1.5).
            `sportifs` also carries the mountain block above, so it shows two
            counterpart sections — the same stacking the plein-air page itself
            already has (mountain + coastal), which is why the heading here does
            not reuse the « Le profil voisin » formula. */}
        {["sportifs", "neo-ruraux", "asthmatiques-allergiques"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil qui met le dehors en premier
            </h3>
            <Link href="/pour-qui/amateurs-de-plein-air" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🥾</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Passer ses journées dehors, pas seulement ses week-ends
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus place le cadre naturel en second rideau, derrière
                      un axe qui commande tout le reste : une ville peut y monter sans
                      qu&apos;on y vive particulièrement dehors. Les{" "}
                      <span className="underline">villes classées sur le dehors d&apos;abord</span>{" "}
                      inversent l&apos;ordre : le cadre naturel d&apos;abord, puis un air
                      respirable et un été qui ne cloue pas à l&apos;intérieur. Ils ne
                      privilégient aucun terrain, et une ville de forêt y devance des
                      ports comme des villes de piémont. Deux limites y sont assumées : l&apos;air
                      est une moyenne départementale, la même pour toutes les communes
                      d&apos;un département, et le confort d&apos;été se déduit de la
                      température moyenne de juillet, pas d&apos;un décompte de jours de
                      canicule.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Country-of-departure counterpart — visible only for the returning-expat
            profile. The top-20 above ranks French cities; what it cannot rank is
            the gap with the country you are leaving, which is where the friction
            actually sits (net-to-gross, health cover, schooling). */}
        {profile.slug === "expat-retour" && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              L&apos;autre moitié du problème — le pays que vous quittez
            </h3>
            <Link href="/expat-retour" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>✈️</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Rentrer en France : les fiches par pays d&apos;origine
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le classement ci-dessus compare des villes françaises entre elles.
                      Il ne dit rien de l&apos;écart avec le pays que vous quittez — et c&apos;est
                      là que ça coince : passage du net suisse ou émirati au net français,
                      bascule de la couverture santé, année fiscale coupée en deux,
                      échange du permis, scolarité des enfants. Les{" "}
                      <span className="underline">fiches retour d&apos;expatriation</span>{" "}
                      traitent chaque pays d&apos;origine séparément, parce que rentrer de
                      Suisse et rentrer du Japon n&apos;ont à peu près rien en commun.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Culture counterpart — les quatre profils où la culture pèse
            réellement (2,0 à 2,5, mesuré sur `PROFILE_PAGES`) mais toujours
            mêlée à un critère d'étape de vie. ⚠️ L'intro du profil culture cite
            aussi « télétravailleurs », qui ne pondère en fait pas la culture du
            tout : ne pas l'ajouter ici sur la foi de cette phrase. */}
        {["couple-sans-enfant", "celibataires", "etudiants", "jeunes-actifs"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand la culture passe devant l&apos;étape de vie
            </h3>
            <Link href="/pour-qui/amateurs-de-culture" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🎭</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes où la programmation commande la semaine
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus pondère la culture, mais mélangée à ce que votre
                      âge ou votre situation exige par ailleurs — début de carrière,
                      vie à deux, années d&apos;études. Les{" "}
                      <span className="underline">villes faites pour un abonné à la saison</span>{" "}
                      inversent l&apos;ordre : la programmation d&apos;abord, le reste autour,
                      avec la praticabilité sans voiture et la sécurité du retour de
                      spectacle à 23 h à la place du critère d&apos;étape de vie. Le
                      barème reste une mesure d&apos;équipements et de patrimoine classé :
                      il ne voit ni la programmation d&apos;un directeur ni l&apos;ancrage
                      d&apos;une scène locale.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Solitude counterpart — visible for the profiles who arrive somewhere
            with a social circle to rebuild rather than to keep: célibataires
            (whose own intro derives its "densité de célibataires" from that very
            score), retraités et futurs retraités (isolement après la sortie du
            travail), néo-ruraux (une petite commune choisie pour son calme),
            expat-retour (le carnet d'adresses est resté dans l'autre pays). */}
        {["celibataires", "retraites", "futurs-retraites", "neo-ruraux", "expat-retour"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le classement complémentaire — vivre entouré
            </h3>
            <Link href="/classements/lien-social" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🤝</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes françaises où l&apos;on vit le moins souvent seul
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus pondère plusieurs axes du site ; celui-ci n&apos;en
                      retient aucun. Il repart d&apos;une mesure du recensement — la part des
                      ménages d&apos;une seule personne — parce que c&apos;est la dimension
                      qu&apos;une bonne note en santé, en calme ou en coût ne garantit
                      jamais. Tous les départements n&apos;y sont pas couverts : les villes
                      qui n&apos;ont pas de valeur propre sont écartées du barème plutôt que
                      classées à égalité sur un repli national.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Jeune-actif counterpart — les trois profils qui **pondèrent**
            `jeuneActif`. ⚠️ Ce n'est leur poids *principal* que sur un des
            trois, contrairement à ce que disait ce commentaire avant le
            2026-09-04 : mesuré sur `PROFILE_PAGES`, jeunes-actifs 2,5 (premier),
            jeunes-diplômés 2,0 (second derrière cost 2,5), célibataires 2,0
            (second derrière culture 2,5, et son intro dérive déjà sa « vitalité
            du bassin jeune-actif » de ce score). Le classement renvoyé est ce
            même score lu seul — moyenne culture + remoteWork + cost, + 0,8
            au-dessus de 100 000 habitants (`jeuneActif` dans
            `lib/owner-scores.ts`, vérifié par exécution) — sans les axes que le
            profil ajoute autour. */}
        {["jeunes-actifs", "jeunes-diplomes", "celibataires"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le classement complémentaire — le critère lu seul
            </h3>
            <Link href="/classements/jeune-actif" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🚀</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes françaises qui portent le mieux un début de carrière
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus combine plusieurs axes autour de ce critère ; ce
                      classement-ci publie le critère seul — culture, télétravail et coût à
                      poids égal, plus un bonus forfaitaire pour les villes de plus de
                      100 000 habitants. Il n&apos;y a pas d&apos;axe transport, ce qui laisse
                      remonter des communes petites, bon marché et culturellement actives. La
                      page dit aussi ce qu&apos;elle est : un indicateur de substitution, en
                      attente d&apos;une mesure directe de la tranche 25-35 ans et des
                      ouvertures d&apos;établissements.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Healthcare-access counterpart — visible on the three profiles that the
            target's own intro names to say where it stops : « mobilité réduite »
            pondère d'abord l'accessibilité PMR des transports, « proches aidants »
            accompagne quelqu'un d'autre et cherche du calme, « asthmatiques et
            allergiques » vise l'air respirable. Aucun des trois ne pondère
            `healthcareAccess` (lib/healthcare-access.ts), qui est le poids cardinal
            du profil renvoyé — vérifié sur PROFILE_PAGES. */}
        {["mobilite-reduite", "proches-aidants", "asthmatiques-allergiques"].includes(profile.slug) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand ce sont les soins qui commandent
            </h3>
            <Link href="/pour-qui/suivi-medical-regulier" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🩺</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes où s&apos;installer avec un suivi médical régulier
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus ne pondère pas l&apos;offre de soins ; celui-ci en
                      fait son critère cardinal — densité de généralistes, spécialistes
                      et plateau technique, distance aux urgences, maillage de
                      pharmacies — puis le croise avec ce qu&apos;un rendez-vous mensuel ou
                      hebdomadaire coûte vraiment : le trajet répété, le reste à charge
                      hors ALD et la résistance à la canicule. La page dit aussi ce
                      qu&apos;elle est : une estimation construite depuis le département,
                      la taille de la commune et son statut hospitalier, pas un relevé
                      de cabinets commune par commune.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Miroir côté soignant — le profil « suivi médical régulier » classe
            le composite d'accès aux soins du point de vue de qui doit s'y rendre ;
            `professionnels-de-sante` lit le même composite sans inversion (pénurie). */}
        {profile.slug === "suivi-medical-regulier" && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil miroir — côté soignant
            </h3>
            <Link href="/pour-qui/professionnels-de-sante" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🧑‍⚕️</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes où s&apos;installer quand on soigne
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Ce top cherche l&apos;offre de soins ; celui-ci part de la même
                      grille et la lit dans l&apos;autre sens, pour une professionnelle ou
                      un professionnel de santé qui cherche un territoire où son
                      cabinet répondra à un vrai besoin.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Hub-distance counterpart — visible on the four profiles that the
            target's own intro names to say where it stops : « télétravailleurs
            salariés » et « freelances » notent la ville pour les jours passés à
            la maison, « sans voiture » et « cyclistes urbains » mesurent la
            mobilité *à l'intérieur* d'une ville. Aucun des quatre ne pondère
            `metroAccess` (vérifié sur PROFILE_PAGES : remoteWork 2,5 pour les
            deux premiers, sansVoiture 3,0 et cyclingMobility 3,0 pour les deux
            autres), et c'est précisément ce qui justifie le renvoi — la distance
            à un bassin d'emploi n'entre dans aucun des quatre barèmes. */}
        {["teletravailleurs", "freelances", "sans-voiture", "cyclistes-urbains"].includes(
          profile.slug,
        ) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand il faut quand même revenir au bureau
            </h3>
            <Link href="/pour-qui/navetteurs-hybrides" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>🚆</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes qui tiennent avec deux ou trois jours au bureau
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus ne regarde pas la distance : quand on ne revient
                      jamais au siège, l&apos;éloignement ne coûte rien, et quand on mesure
                      la mobilité dans la ville, il ne se voit pas. Celui-ci en fait son
                      critère cardinal — le trajet vers le plus proche des douze grands
                      bassins d&apos;emploi — puis le croise avec le loyer, parce que
                      l&apos;hybride revient à acheter du mètre carré avec du temps de
                      transport. La page dit aussi ce qu&apos;elle est : une estimation, qui
                      sous-évalue le trajet réel en relief, et qui compte zéro en Corse et
                      dans les DROM — là, aucune navette hebdomadaire n&apos;existe.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {["navetteurs-hybrides", "teletravailleurs", "jeunes-actifs"].includes(
          profile.slug,
        ) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand les deux doivent trouver un emploi
            </h3>
            <Link href="/pour-qui/couples-a-deux-carrieres" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>💼</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes où deux actifs trouvent chacun leur poste
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Ce classement-ci suppose qu&apos;un seul emploi est à trouver sur
                      place. Quand le conjoint doit lui aussi travailler, le bassin
                      d&apos;emploi redevient le critère principal, croisé avec le
                      télétravail et le loyer.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Air-access counterpart — visible on the three profiles that the
            target's own intro names to say where it stops : « retour
            d'expatriation » traite du retour définitif et de ses démarches,
            « travailleurs frontaliers » mesure une frontière franchie cinq
            matins par semaine, « actifs en hybride » vise douze bassins
            d'emploi français par le rail et la route. Aucun des trois ne
            pondère `airportAccess` (vérifié par exécution sur PROFILE_PAGES :
            life 2,5 / borderAccess 3,0 / metroAccess 3,0 en tête
            respectivement), et c'est précisément ce qui justifie le renvoi —
            `famille-a-l-etranger` est le seul des trente-six profils à peser
            cet axe. */}
        {["expat-retour", "travailleurs-frontaliers", "navetteurs-hybrides"].includes(
          profile.slug,
        ) && (
          <section>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
              Le profil voisin — quand une partie de la famille reste à l&apos;étranger
            </h3>
            <Link href="/pour-qui/famille-a-l-etranger" className="block">
              <Card className="hover:border-[var(--accent)]/40 cursor-pointer transition-colors">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden>✈️</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Les villes où s&apos;installer quand la vie reste à cheval sur deux pays
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Le top ci-dessus suppose que la vie tient d&apos;un seul côté de la
                      frontière — un retour qu&apos;on solde, une frontière qu&apos;on
                      franchit tous les matins, un bureau qu&apos;on rejoint en train.
                      Celui-ci part de l&apos;inverse : un conjoint, des parents ou des
                      enfants restés ailleurs, donc quelques voyages par an plutôt
                      qu&apos;un trajet quasi quotidien — deux rythmes qui ne se
                      classent pas pareil. Son critère cardinal est l&apos;accès aérien
                      international, et
                      il ne se confond pas avec « l&apos;aéroport le plus proche » : ce qui
                      compte est ce qu&apos;on peut prendre un mardi de novembre, pas la
                      longueur de la piste. La page dit aussi ses limites : la distance est
                      estimée à vol d&apos;oiseau et sous-évalue le relief, et le barème ne
                      pondère pas le bruit des avions — le document opposable reste le plan
                      d&apos;exposition au bruit de la plateforme.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* Other profiles */}
        <section>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-3">
            Autres profils
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {others.map((p) => (
              <Link
                key={p.slug}
                href={`/pour-qui/${p.slug}`}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm hover:border-[var(--accent)]/40 transition-colors"
              >
                <span className="text-xl" aria-hidden>
                  {p.emoji}
                </span>
                <span className="text-[var(--text-primary)]">{p.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="text-xs text-[var(--text-tertiary)] text-center">
          Pour un matching personnalisé combinant tous les critères, faites le{" "}
          <Link href="/quiz-compatibilite" className="underline">
            quiz de compatibilité
          </Link>
          .
        </p>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 pb-10">

        <FeedbackWidget />

      </div>

      <Footer />
    </main>
  );
}
