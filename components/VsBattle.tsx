// R11.6 — animated VS battle UI for /comparer/[pair].
// Pure server component: CSS keyframes only, zero JS. Each row reveals in
// sequence, bars fill from the centre outwards, the winning side stays vivid
// and the loser fades, the final verdict pulses.

import { scoreColor, scoreHex } from "@/lib/utils";
import type { CitySeed } from "@/data/cities-seed";
import { num1 } from "@/lib/serp-lead";

type ScoreShape = CitySeed["scores"];

const ROWS_FR: Array<{ key: keyof ScoreShape; label: string; icon: string }> = [
  { key: "global",     label: "Global",     icon: "⭐" },
  { key: "life",       label: "Qualité",    icon: "✨" },
  { key: "transport",  label: "Transport",  icon: "🚊" },
  { key: "nature",     label: "Nature",     icon: "🌳" },
  { key: "cost",       label: "Coût",       icon: "💰" },
  { key: "safety",     label: "Sécurité",   icon: "🛡️" },
  { key: "culture",    label: "Culture",    icon: "🎭" },
  { key: "remoteWork", label: "Remote",     icon: "💻" },
  { key: "schools",    label: "Écoles",     icon: "🎓" },
];

const ROWS_EN: Array<{ key: keyof ScoreShape; label: string; icon: string }> = [
  { key: "global",     label: "Overall",    icon: "⭐" },
  { key: "life",       label: "Quality",    icon: "✨" },
  { key: "transport",  label: "Transport",  icon: "🚊" },
  { key: "nature",     label: "Nature",     icon: "🌳" },
  { key: "cost",       label: "Cost",       icon: "💰" },
  { key: "safety",     label: "Safety",     icon: "🛡️" },
  { key: "culture",    label: "Culture",    icon: "🎭" },
  { key: "remoteWork", label: "Remote",     icon: "💻" },
  { key: "schools",    label: "Schools",    icon: "🎓" },
];

interface CityInput {
  name: string;
  slug: string;
  region?: string | null;
  scores: ScoreShape;
}

interface Props {
  a: CityInput;
  b: CityInput;
  locale?: "fr" | "en";
}

const KEYFRAMES = `
@keyframes vsb-in-left  { from { transform: translateX(-28px) scale(.94); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes vsb-in-right { from { transform: translateX(28px)  scale(.94); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes vsb-pop {
  0%   { transform: scale(0.35) rotate(-14deg); opacity: 0; }
  55%  { transform: scale(1.22) rotate(6deg);   opacity: 1; }
  80%  { transform: scale(0.94) rotate(-2deg); }
  100% { transform: scale(1)    rotate(0);      opacity: 1; }
}
@keyframes vsb-ring {
  0%   { transform: scale(0.85); opacity: 0.55; }
  70%  { transform: scale(1.85); opacity: 0; }
  100% { transform: scale(1.85); opacity: 0; }
}
@keyframes vsb-bar-l { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes vsb-bar-r { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes vsb-row-in { from { transform: translateY(6px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes vsb-flash {
  0%, 100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
  50%      { box-shadow: 0 0 24px 6px rgba(219, 39, 119, 0.32); }
}
.vsb-in-l    { animation: vsb-in-left  .6s ease-out 0s both; }
.vsb-in-r    { animation: vsb-in-right .6s ease-out 0s both; }
.vsb-pop     { animation: vsb-pop      .75s cubic-bezier(.34,1.56,.64,1) .25s both; }
.vsb-ring    { animation: vsb-ring     1.8s ease-out .45s both; }
.vsb-bar-l   { transform-origin: right center; animation: vsb-bar-l .8s cubic-bezier(.22,.61,.36,1) both; }
.vsb-bar-r   { transform-origin: left  center; animation: vsb-bar-r .8s cubic-bezier(.22,.61,.36,1) both; }
.vsb-row-in  { animation: vsb-row-in .45s ease-out both; }
.vsb-flash   { animation: vsb-flash 1.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .vsb-in-l, .vsb-in-r, .vsb-pop, .vsb-ring,
  .vsb-bar-l, .vsb-bar-r, .vsb-row-in, .vsb-flash { animation: none !important; transform: none !important; }
}
`;

export function VsBattle({ a, b, locale = "fr" }: Props) {
  const ROWS = locale === "en" ? ROWS_EN : ROWS_FR;
  const wins = ROWS.reduce(
    (acc, { key }) => {
      const va = a.scores[key];
      const vb = b.scores[key];
      if (va > vb) acc.a++;
      else if (vb > va) acc.b++;
      else acc.tie++;
      return acc;
    },
    { a: 0, b: 0, tie: 0 },
  );
  const winner = wins.a > wins.b ? a : wins.b > wins.a ? b : null;
  const total = ROWS.length;
  const verdictDelay = 0.55 + ROWS.length * 0.13 + 0.55;

  return (
    <div className="relative">
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:gap-6">
        <div className="vsb-in-l rounded-2xl bg-gradient-to-b from-[#EEF2FF] to-white ring-1 ring-[#C7D2FE] shadow-[0_14px_34px_-22px_rgba(79,70,229,0.6)] p-3 sm:p-6 text-center">
          <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#4338CA] font-semibold mb-1">Challenger A</div>
          <div className="text-lg sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">{a.name}</div>
          {a.region && (
            <div className="text-[10px] sm:text-xs text-[var(--text-tertiary)] mt-0.5 truncate">{a.region}</div>
          )}
          <div className={`mt-2 text-2xl sm:text-4xl font-bold font-mono-data ${scoreColor(a.scores.global)}`}>
            {num1(a.scores.global, locale)}
            <span className="text-sm sm:text-base text-[var(--text-tertiary)]">/10</span>
          </div>
          <div className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] font-semibold">
            {locale === "en"
              ? `${wins.a} axis${wins.a !== 1 ? "es" : ""} won`
              : `${wins.a} axe${wins.a > 1 ? "s" : ""} gagné${wins.a > 1 ? "s" : ""}`}
          </div>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="vsb-ring absolute h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-[#EC4899]/25 pointer-events-none" aria-hidden />
          <div className="vsb-pop relative z-10 plaque h-12 w-12 sm:h-20 sm:w-20 justify-center !rounded-full !p-0 font-extrabold text-base sm:text-3xl">
            VS
          </div>
        </div>

        <div className="vsb-in-r rounded-2xl bg-gradient-to-b from-[#FDF2F8] to-white ring-1 ring-[#FBCFE8] shadow-[0_14px_34px_-22px_rgba(219,39,119,0.6)] p-3 sm:p-6 text-center">
          <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#BE185D] font-semibold mb-1">Challenger B</div>
          <div className="text-lg sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">{b.name}</div>
          {b.region && (
            <div className="text-[10px] sm:text-xs text-[var(--text-tertiary)] mt-0.5 truncate">{b.region}</div>
          )}
          <div className={`mt-2 text-2xl sm:text-4xl font-bold font-mono-data ${scoreColor(b.scores.global)}`}>
            {num1(b.scores.global, locale)}
            <span className="text-sm sm:text-base text-[var(--text-tertiary)]">/10</span>
          </div>
          <div className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] font-semibold">
            {locale === "en"
              ? `${wins.b} axis${wins.b !== 1 ? "es" : ""} won`
              : `${wins.b} axe${wins.b > 1 ? "s" : ""} gagné${wins.b > 1 ? "s" : ""}`}
          </div>
        </div>
      </div>

      <div className="mt-6 sm:mt-8 rounded-2xl bg-white ring-1 ring-[#C7D2FE] shadow-[0_18px_40px_-26px_rgba(79,70,229,0.55)] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-5">
          <span className="gradient-text">{locale === "en" ? "Head-to-head by criterion" : "Le duel critère par critère"}</span>
        </h2>
        <div className="space-y-4 sm:space-y-5">
          {ROWS.map(({ key, label, icon }, i) => {
            const va = a.scores[key];
            const vb = b.scores[key];
            const aWins = va > vb;
            const bWins = vb > va;
            const tie = !aWins && !bWins;
            const baseDelay = 0.55 + i * 0.13;
            const barDelay = baseDelay + 0.12;
            const badgeDelay = baseDelay + 0.55;
            const aColor = scoreHex(va);
            const bColor = scoreHex(vb);

            return (
              <div
                key={key}
                className="vsb-row-in"
                style={{ animationDelay: `${baseDelay}s` }}
              >
                <div className="grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-1.5 sm:gap-3">
                  <span
                    className={`w-8 sm:w-10 text-right text-xs sm:text-sm font-bold font-mono-data tabular-nums ${aWins ? scoreColor(va) : "text-[var(--text-tertiary)]"}`}
                  >
                    {num1(va, locale)}
                  </span>
                  <div className="h-2.5 sm:h-3 rounded-l-full bg-[#EEF2FF] overflow-hidden flex justify-end">
                    <div
                      className="vsb-bar-l h-full rounded-l-full"
                      style={{
                        width: `${(va / 10) * 100}%`,
                        background: aWins ? aColor : `${aColor}55`,
                        animationDelay: `${barDelay}s`,
                        boxShadow: aWins ? `0 0 10px ${aColor}88` : undefined,
                        opacity: aWins ? 1 : 0.65,
                      }}
                    />
                  </div>
                  <div className="text-[10px] sm:text-xs font-semibold text-[var(--text-secondary)] text-center px-1 leading-tight whitespace-nowrap">
                    <span className="block text-sm sm:text-base" aria-hidden>{icon}</span>
                    <span className="block">{label}</span>
                  </div>
                  <div className="h-2.5 sm:h-3 rounded-r-full bg-[#FDF2F8] overflow-hidden">
                    <div
                      className="vsb-bar-r h-full rounded-r-full"
                      style={{
                        width: `${(vb / 10) * 100}%`,
                        background: bWins ? bColor : `${bColor}55`,
                        animationDelay: `${barDelay}s`,
                        boxShadow: bWins ? `0 0 10px ${bColor}88` : undefined,
                        opacity: bWins ? 1 : 0.65,
                      }}
                    />
                  </div>
                  <span
                    className={`w-8 sm:w-10 text-xs sm:text-sm font-bold font-mono-data tabular-nums ${bWins ? scoreColor(vb) : "text-[var(--text-tertiary)]"}`}
                  >
                    {num1(vb, locale)}
                  </span>
                </div>
                <div
                  className="vsb-row-in mt-1.5 flex justify-center"
                  style={{ animationDelay: `${badgeDelay}s` }}
                >
                  {tie ? (
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-[#F1F0FF] text-[#4338CA]">
                      = {locale === "en" ? "Tie" : "Égalité"}
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${aWins ? "bg-[#E0E7FF] text-[#4338CA]" : "bg-[#FCE7F3] text-[#BE185D]"}`}
                    >
                      ✓ {(aWins ? a : b).name}
                      <span className="opacity-70">+{num1(Math.abs(va - vb), locale)}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="vsb-row-in vsb-flash mt-8 rounded-2xl ring-1 ring-[#DDD6FE] p-5 sm:p-6 text-center"
          style={{
            animationDelay: `${verdictDelay}s, ${verdictDelay + 0.4}s`,
            animationFillMode: "both, both",
            background:
              "linear-gradient(135deg, #EEF2FF 0%, #FDF2F8 55%, #ECFEFF 100%)",
          }}
        >
          <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#4338CA] font-bold mb-1">
            {locale === "en" ? "Final verdict" : "Verdict final"}
          </div>
          {winner ? (
            <>
              <p className="text-xl sm:text-2xl font-bold">
                <span aria-hidden>🏆 </span><span className="gradient-text">{locale === "en" ? `${winner.name} wins` : `${winner.name} l’emporte`}</span>
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {locale === "en"
                  ? `${winner === a ? wins.a : wins.b} axes won out of ${total} · ${num1(Math.abs(a.scores.global - b.scores.global), locale)} pt gap overall`
                  : `${winner === a ? wins.a : wins.b} axes gagnés sur ${total} · écart ${num1(Math.abs(a.scores.global - b.scores.global), locale)} pt au global`}
              </p>
            </>
          ) : (
            <>
              <p className="text-xl sm:text-2xl font-bold text-[#4338CA]">
                ⚖️ {locale === "en" ? "Perfect tie" : "Égalité parfaite"}
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {locale === "en"
                  ? `${wins.a}–${wins.b} on key axes · the right choice depends on your priorities`
                  : `${wins.a}–${wins.b} sur les axes décisifs · le choix dépend de tes priorités`}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
