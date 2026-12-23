import type { Metadata } from "next";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CITIES_SEED } from "@/data/cities-seed";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { VERDICT_META, REF_SURFACE_M2, type RentVsBuyVerdict } from "@/lib/rent-vs-buy";
import { buildRentVsBuy } from "@/lib/rent-vs-buy-rankings";
import { cityAlternatesEn } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ locale: "en", slug: c.slug }));
}

// English verdict copy for the French RentVsBuyVerdict enum. The CSS `tone`
// classes are reused from the shared VERDICT_META.
const VERDICT_EN: Record<RentVsBuyVerdict, { label: string; advice: string }> = {
  "fortement-acheteur": {
    label: "Strongly buy",
    advice: "The price-to-rent ratio is very low: buying pays for itself in under 13 years of rent. Worth it even for a 5-7 year stay.",
  },
  acheteur: {
    label: "Buy",
    advice: "Buying stays advantageous as long as you stay at least 6-8 years. The market offers a healthy price-to-rent balance.",
  },
  equilibre: {
    label: "Balanced",
    advice: "Buying and renting roughly even out. It comes down to how long you stay: over 10 years favours buying, otherwise rent.",
  },
  locataire: {
    label: "Rent",
    advice: "Purchase prices are high relative to rents. Renting keeps your flexibility without paying the premium.",
  },
  "fortement-locataire": {
    label: "Strongly rent",
    advice: "The price-to-rent ratio is very stretched: buying only breaks even past 30 years of rent. Renting stays rational for most profiles.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const data = buildRentVsBuy(slug);
  return {
    title: data
      ? `Renting vs buying in ${city.name} 2027 — ratio ${data.rentToPriceRatio} (${VERDICT_EN[data.verdict].label})`
      : `Renting vs buying in ${city.name} 2027`,
    description: clampMeta(
      data
        ? `Should you rent or buy in ${city.name}? Price-to-rent ratio ${data.rentToPriceRatio}, T3 mortgage ${data.monthlyMortgage} €/mo, deposit payback ${data.paybackYears ? data.paybackYears + " years" : "n/a"}. Built on rent/price medians + January 2026 lending rates.`
        : `Should you rent or buy in ${city.name}? Rent and price-per-m² data plus a 25-year mortgage simulation.`,
    ),
    alternates: cityAlternatesEn("own-vs-rent", slug),
  };
}

function StatRow({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border)]/50 py-2 last:border-0">
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      <span className={`text-sm font-mono-data font-semibold tabular-nums ${tone ?? "text-[var(--text-primary)]"}`}>{value}</span>
    </div>
  );
}

export default async function EnCityOwnVsRent({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();
  const data = buildRentVsBuy(slug);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Cities", path: "/cities" },
    { name: city.name, path: `/cities/${slug}` },
    { name: "Own vs rent", path: `/cities/${slug}/own-vs-rent` },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-aurora pt-14 pb-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <nav className="mb-6 text-sm text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
          {" · "}
          <Link href="/cities" className="hover:text-[var(--accent)]">Cities</Link>
          {" · "}
          <Link href={`/cities/${slug}`} className="hover:text-[var(--accent)]">{city.name}</Link>
          {" · "}
          <span>Own vs rent</span>
        </nav>
        <div className="flex items-center gap-3 mb-3">
          <span aria-hidden className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl grad-head-0 text-2xl shadow-[0_10px_24px_-12px_rgba(79,70,229,0.7)]">🏠</span>
          <h1 className="text-3xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight">
            Renting vs buying in <span className="gradient-text">{city.name}</span>
          </h1>
        </div>
        <p className="text-[var(--text-secondary)] text-lg leading-relaxed">
          Price-to-rent ratio, a 25-year mortgage simulation, and how long it takes the
          deposit to pay back. All derived from the site&apos;s median T3 rent and
          price-per-m² figures plus January 2026 lending rates.
        </p>
        </div>
      </section>

      {!data ? (
        <section className="band band-indigo py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
            <p className="text-sm text-[var(--text-secondary)]">
              Not enough rent / price data for <strong>{city.name}</strong> in the housing
              dataset. See the <Link href={`/cities/${slug}`} className="underline">city profile</Link>{" "}
              for the medians we do have.
            </p>
          </div>
          </div>
        </section>
      ) : (
        <>
          {/* Verdict */}
          <section className="band band-indigo py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)] mb-1">Verdict</p>
                  <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${VERDICT_META[data.verdict].tone}`}>
                    {VERDICT_EN[data.verdict].label}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)] mb-1">Price-to-rent ratio</p>
                  <p className="text-3xl font-bold font-mono-data tabular-nums text-[var(--text-primary)]">
                    {data.rentToPriceRatio}
                  </p>
                  <p className="text-[10px] text-[var(--text-tertiary)]">years of rent<br />to match the purchase</p>
                </div>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {VERDICT_EN[data.verdict].advice}
              </p>
              <div className="mt-3 rounded-xl bg-[var(--band-indigo)] p-3 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                <strong className="text-[var(--text-primary)]">How to read this ratio:</strong> it shows how many years of rent
                it would take to equal the purchase price. <strong>&lt; 15 years: buying strongly favoured</strong>,
                15-20: standard balance, 20-25: renting is often smarter,
                <strong> &gt; 25 years: a stretched market where buying rarely wins</strong>.
              </div>
            </div>
            </div>
          </section>

          {/* Raw figures + monthly + payback — pink band */}
          <section className="band band-pink py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-xl font-bold mb-1"><span className="gradient-text">The numbers</span></h2>
            <p className="text-xs text-[var(--text-tertiary)] mb-3">
              Reference surface: median T3 of {REF_SURFACE_M2} m². Rent and price-per-m²
              medians from French rent observatories and DVF transaction data.
            </p>
            <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(219,39,119,0.45)]">
              <StatRow label="T3 purchase price" value={`€${data.priceT3.toLocaleString("en-GB")}`} />
              <StatRow label="Annual T3 rent" value={`€${data.rentT3Annual.toLocaleString("en-GB")}`} />
              <StatRow label="Deposit (10%)" value={`€${data.apport.toLocaleString("en-GB")}`} />
              <StatRow label="Notary fees (7.5%)" value={`€${data.notaryFees.toLocaleString("en-GB")}`} />
              <StatRow label="Cash needed up front" value={`€${data.totalCashIn.toLocaleString("en-GB")}`} />
            </div>

            {/* Monthly comparison */}
            <h2 className="mt-10 text-xl font-bold mb-1"><span className="gradient-text">Monthly comparison</span></h2>
            <p className="text-xs text-[var(--text-tertiary)] mb-3">
              25-year repayment mortgage at 3.4% APR (median French bank rates, January 2026).
              Owner costs = 1.2% of the price per year (property tax, upkeep, landlord insurance).
            </p>
            <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(219,39,119,0.45)]">
              <StatRow label="Mortgage payment" value={`€${data.monthlyMortgage.toLocaleString("en-GB")}/mo`} />
              <StatRow label="+ Owner costs" value={`€${data.monthlyOwnerCharges.toLocaleString("en-GB")}/mo`} />
              <StatRow label="= Total owner cost" value={`€${(data.monthlyMortgage + data.monthlyOwnerCharges).toLocaleString("en-GB")}/mo`} />
              <StatRow label="T3 rent (as a tenant)" value={`€${Math.round(data.rentT3Annual / 12).toLocaleString("en-GB")}/mo`} />
              <StatRow
                label="Gap"
                value={`${data.monthlySavingsVsRent > 0 ? "−" : "+"}€${Math.abs(Math.round(data.monthlySavingsVsRent))}/mo`}
                tone={data.monthlySavingsVsRent > 0 ? "text-emerald-700" : "text-red-700"}
              />
            </div>

            {/* Payback */}
            <div className="mt-6 rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(219,39,119,0.45)]">
              <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)] mb-2">Deposit payback</p>
              {data.paybackYears != null ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  With €{data.totalCashIn.toLocaleString("en-GB")} of cash tied up (deposit + notary fees) and a rent
                  saving of <strong className="text-[var(--text-primary)]">€{Math.round(data.monthlySavingsVsRent)}/mo</strong>,
                  you recover your stake in <strong className="text-[var(--text-primary)]">{data.paybackYears} years</strong>
                  {" "}— beyond that point, owning is a net gain.
                </p>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">
                  The monthly owner cost (mortgage + charges) exceeds the T3 rent, so the deposit never pays
                  back through rent savings alone. Buying here is only justified by resale capital gains,
                  which fall outside our scope — see the <Link href="/methodology" className="underline">methodology</Link>.
                </p>
              )}
            </div>
            </div>
          </section>
        </>
      )}

      {/* Next steps + feedback — white band */}
      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-xs text-[var(--text-tertiary)] mb-5">
          Estimate — based on median rent / price figures and January 2026 bank rates. Your
          real situation may differ (larger deposit, negotiated rate, agency fees, tax schemes).
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/cities/${slug}`} className="rounded-full grad-head-0 px-5 py-2.5 text-white font-semibold shadow-[0_10px_24px_-12px_rgba(79,70,229,0.7)] hover:opacity-90">Back to {city.name}</Link>
          <Link href={`/cities/${slug}/cost-of-living`} className="rounded-full bg-[var(--band-indigo)] px-5 py-2.5 font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]">Cost of living</Link>
        </div>
        <div className="mt-10">
          <FeedbackWidget />
        </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
