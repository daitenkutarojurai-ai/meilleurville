"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/AppLink";
import type { CityLight, LeanMeta } from "@/lib/cities-light";
import { DromStrip } from "@/components/DromStrip";
import { scoreHex as scoreColor } from "@/lib/utils";
import { regionToSlug } from "@/lib/regions";
import { LazyFrance3D } from "@/components/france3d/LazyFrance3D";
import type { Item3D } from "@/components/france3d/France3D";

type ScoreKey = "global" | "nature" | "cost" | "safety" | "transport" | "culture" | "remoteWork" | "schools";

const SCORE_OPTIONS: Array<{ key: ScoreKey; label: string; emoji: string }> = [
  { key: "global", label: "Score global", emoji: "🌍" },
  { key: "nature", label: "Nature", emoji: "🌲" },
  { key: "cost", label: "Coût de vie", emoji: "💸" },
  { key: "safety", label: "Sécurité", emoji: "🛡️" },
  { key: "transport", label: "Transport", emoji: "🚆" },
  { key: "culture", label: "Culture", emoji: "🎭" },
  { key: "remoteWork", label: "Télétravail", emoji: "💻" },
  { key: "schools", label: "Écoles", emoji: "🎓" },
];

// Hand-traced French border (lng, lat) — closed polygon (same as homepage map)
const BORDER: Array<[number, number]> = [
  [2.38, 51.04], [1.85, 50.95], [1.6, 50.7], [0.7, 50.0], [0.07, 49.51],
  [-1.0, 49.4], [-1.62, 49.64], [-1.95, 49.72], [-2.0, 49.0], [-3.0, 48.83],
  [-4.49, 48.39], [-4.7, 48.1], [-4.55, 47.85], [-4.10, 48.0], [-3.36, 47.74],
  [-2.6, 47.5], [-2.33, 47.22], [-1.85, 46.7], [-1.55, 46.5], [-1.15, 46.16],
  [-1.03, 45.62], [-1.16, 44.66], [-1.4, 44.2], [-1.47, 43.49], [-1.78, 43.36],
  [-0.7, 43.0], [0.5, 42.85], [1.7, 42.6], [2.89, 42.69], [3.17, 42.44],
  [3.6, 43.3], [4.6, 43.4], [5.37, 43.30], [5.93, 43.12], [6.6, 43.18],
  [7.27, 43.71], [7.50, 43.78], [7.0, 44.2], [6.85, 44.85], [6.95, 45.5],
  [7.05, 45.92], [6.85, 46.13], [6.14, 46.21], [6.1, 46.5], [6.45, 47.0],
  [6.95, 47.5], [7.34, 47.75], [7.55, 48.1], [7.75, 48.58], [8.0, 48.95],
  [8.18, 48.97], [7.5, 49.05], [6.95, 49.18], [6.5, 49.45], [6.0, 49.55],
  [5.5, 49.55], [4.85, 49.79], [4.85, 50.15], [4.2, 50.28], [3.7, 50.5],
  [3.06, 50.63], [2.6, 50.85], [2.38, 51.04],
];

// Hand-traced Corsica polygon (lng, lat) — same as homepage map
const CORSICA: Array<[number, number]> = [
  [9.45, 43.02], [9.56, 42.85], [9.55, 42.55], [9.52, 42.13],
  [9.40, 41.85], [9.28, 41.55], [9.17, 41.38], [9.05, 41.40],
  [8.79, 41.56], [8.65, 41.92], [8.55, 42.10], [8.65, 42.40],
  [8.55, 42.55], [8.85, 42.75], [9.10, 42.93], [9.25, 43.00],
  [9.45, 43.02],
];

const LNG_MIN = -5.6;
const LNG_MAX = 9.8;
const LAT_MIN = 41.2;
const LAT_MAX = 51.4;
const PAD = 22;
const W = 800;
const H = 820;
const SCALE_X = (W - PAD * 2) / (LNG_MAX - LNG_MIN);
const SCALE_Y = (H - PAD * 2) / (LAT_MAX - LAT_MIN);

function project(lng: number, lat: number): [number, number] {
  return [PAD + (lng - LNG_MIN) * SCALE_X, PAD + (LAT_MAX - lat) * SCALE_Y];
}

function isMetropolitan(lng: number, lat: number): boolean {
  return lng >= -6 && lng <= 10 && lat >= 40 && lat <= 52;
}

// scoreColor is imported above from @/lib/utils (single source of truth)

function scoreSize(score: number): number {
  return 5 + Math.max(0, score - 4) * 0.9;
}

function buildPath(points: Array<[number, number]>): string {
  return (
    "M " +
    points
      .map(([lng, lat]) => {
        const [x, y] = project(lng, lat);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" L ") +
    " Z"
  );
}

const BORDER_PATH = buildPath(BORDER);
const CORSICA_PATH = buildPath(CORSICA);

interface HoverState {
  slug: string;
  x: number;
  y: number;
}

interface CarteDot {
  slug: string;
  name: string;
  region: string;
  score: number;
  x: number;
  y: number;
  color: string;
  r: number;
  delay: number;
}

// Static layers below are memoised so a hover (tooltip/highlight state only)
// doesn't re-render the ~1,000+ SVG nodes of the dot and heat layers.
// One shared gradient per score-tier colour (objectBoundingBox scales to each
// circle's bbox) — per-city userSpaceOnUse defs were ~540 nodes of prerendered
// HTML for an identical render.
const CarteHeatLayer = memo(function CarteHeatLayer({ cities, scoreKey }: { cities: CityLight[]; scoreKey: ScoreKey }) {
  const tierHexes = [...new Set(cities.map((c) => scoreColor(c.scores[scoreKey])))];
  return (
    <g clipPath="url(#cFranceClip)" opacity="0.55" style={{ mixBlendMode: "screen" }}>
      {tierHexes.map((hex) => (
        <radialGradient key={hex} id={`cheat-${hex.slice(1)}`}>
          <stop offset="0%" stopColor={hex} stopOpacity="0.55" />
          <stop offset="100%" stopColor={hex} stopOpacity="0" />
        </radialGradient>
      ))}
      {cities.map((c) => {
        const [x, y] = project(c.longitude, c.latitude);
        const r = 70 + (c.scores[scoreKey] - 7.5) * 30;
        return (
          <circle
            key={`chc-${c.slug}`}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            r={Math.round(r)}
            fill={`url(#cheat-${scoreColor(c.scores[scoreKey]).slice(1)})`}
          />
        );
      })}
    </g>
  );
});

const CarteDotLayer = memo(function CarteDotLayer({
  dots,
  mounted,
  onHover,
}: {
  dots: CarteDot[];
  mounted: boolean;
  onHover: (h: HoverState | null) => void;
}) {
  return (
    <g>
      {dots.map((d) => (
        <a
          key={d.slug}
          href={`/villes/${d.slug}`}
          aria-label={`Voir ${d.name}`}
          className="cursor-pointer carte-dot"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "scale(1)" : "scale(0)",
            transformOrigin: `${d.x}px ${d.y}px`,
            transformBox: "view-box",
            transition: `opacity 0.4s ease ${d.delay}ms, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${d.delay}ms`,
          }}
          onMouseEnter={() => onHover({ slug: d.slug, x: d.x, y: d.y })}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover({ slug: d.slug, x: d.x, y: d.y })}
          onBlur={() => onHover(null)}
        >
          <circle cx={d.x} cy={d.y} r={d.r * 2.6} fill={d.color} opacity="0.18" filter="url(#cDotGlow)" />
          <circle cx={d.x} cy={d.y} r={d.r * 1.6} fill={d.color} opacity="0.35" />
          <circle cx={d.x} cy={d.y} r={d.r} fill={d.color} stroke="white" strokeWidth="1" />
        </a>
      ))}
    </g>
  );
});

export function CarteClient({
  cities,
  rentT2BySlug,
  leanMeta,
}: {
  cities: CityLight[];
  rentT2BySlug: Record<string, number>;
  leanMeta: LeanMeta;
}) {
  const [scoreKey, setScoreKey] = useState<ScoreKey>("global");
  const [hover, setHover] = useState<HoverState | null>(null);
  const [mounted, setMounted] = useState(false);
  const [want3D, setWant3D] = useState(false);
  const [has3D, setHas3D] = useState(true);
  const is3D = want3D && has3D;
  const [view, setView] = useState<"villes" | "regions" | "departements">("villes");
  const [leanFilter, setLeanFilter] = useState<string>("");
  const mapRef = useRef<HTMLDivElement | null>(null);

  const passLean = (slug: string) => !leanFilter || leanMeta.map[slug] === leanFilter;

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Cursor spotlight
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    function onMove(e: PointerEvent) {
      if (!el) return;
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
      el.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
    }
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  const sorted = useMemo(
    () => [...cities].sort((a, b) => b.scores[scoreKey] - a.scores[scoreKey]),
    [cities, scoreKey]
  );

  const dots = useMemo(
    () =>
      [...cities]
        .filter((c) => isMetropolitan(c.longitude, c.latitude) && passLean(c.slug))
        .sort((a, b) => a.scores[scoreKey] - b.scores[scoreKey]) // low scores drawn first (below)
        .map((c, i) => {
          const [x, y] = project(c.longitude, c.latitude);
          return {
            slug: c.slug,
            name: c.name,
            region: c.region,
            score: c.scores[scoreKey],
            x,
            y,
            color: scoreColor(c.scores[scoreKey]),
            r: scoreSize(c.scores[scoreKey]),
            delay: i * 8,
          };
        }),
    [cities, scoreKey, leanFilter, leanMeta]
  );

  // Heat-layer cities — memoised separately so hover doesn't re-filter.
  const heatCities = useMemo(
    () =>
      cities.filter(
        (c) => isMetropolitan(c.longitude, c.latitude) && c.scores[scoreKey] >= 7.5 && passLean(c.slug)
      ),
    [cities, scoreKey, leanFilter, leanMeta]
  );

  // Region aggregate layer — one bubble per metropolitan region, coloured by
  // the average of its cities' current-metric score (weighted average via mean).
  const regionAgg = useMemo(() => {
    const groups: Record<string, { sumLng: number; sumLat: number; sumScore: number; n: number }> = {};
    for (const c of cities) {
      if (!isMetropolitan(c.longitude, c.latitude) || !passLean(c.slug)) continue;
      const g = (groups[c.region] ??= { sumLng: 0, sumLat: 0, sumScore: 0, n: 0 });
      g.sumLng += c.longitude;
      g.sumLat += c.latitude;
      g.sumScore += c.scores[scoreKey];
      g.n += 1;
    }
    return Object.entries(groups)
      .map(([region, g]) => {
        const avg = g.sumScore / g.n;
        const [x, y] = project(g.sumLng / g.n, g.sumLat / g.n);
        return { region, slug: regionToSlug(region), avg, n: g.n, x, y, color: scoreColor(avg), r: 16 + Math.sqrt(g.n) * 2.6 };
      })
      .sort((a, b) => b.r - a.r); // largest first so smaller bubbles stay clickable on top
  }, [cities, scoreKey, leanFilter, leanMeta]);

  // Department aggregate layer — one small bubble per department (96 metro).
  // No text label under the bubble (96 names would be unreadable): the value
  // sits inside, the name lives in the aria-label + native <title> tooltip.
  // regionToSlug is a generic slugifier — same normalization as deptToSlug in
  // lib/dept-slug.ts, which client code must not import (it pulls the seed).
  const deptAgg = useMemo(() => {
    const groups: Record<string, { sumLng: number; sumLat: number; sumScore: number; n: number }> = {};
    for (const c of cities) {
      if (!isMetropolitan(c.longitude, c.latitude) || !passLean(c.slug)) continue;
      const g = (groups[c.department] ??= { sumLng: 0, sumLat: 0, sumScore: 0, n: 0 });
      g.sumLng += c.longitude;
      g.sumLat += c.latitude;
      g.sumScore += c.scores[scoreKey];
      g.n += 1;
    }
    return Object.entries(groups)
      .map(([dept, g]) => {
        const avg = g.sumScore / g.n;
        const [x, y] = project(g.sumLng / g.n, g.sumLat / g.n);
        return { dept, slug: regionToSlug(dept), avg, n: g.n, x, y, color: scoreColor(avg), r: 9 + Math.sqrt(g.n) * 1.6 };
      })
      .sort((a, b) => b.r - a.r);
  }, [cities, scoreKey, leanFilter, leanMeta]);

  // 3D volumes: a column per city, or the departments / regions raised to their
  // average. Heights run from the lowest value shown to the highest: on a scale
  // from 0 to 10 every volume would look the same.
  const { items3D, labels3D } = useMemo(() => {
    const metro = cities.filter((c) => isMetropolitan(c.longitude, c.latitude) && passLean(c.slug));
    const fr = (v: number) => v.toFixed(1).replace(".", ",");
    const count = (n: number) => `${n} ville${n > 1 ? "s" : ""}`;
    let raw: Array<Omit<Item3D, "h" | "value" | "color"> & { v: number }>;
    if (view === "villes") {
      raw = metro.map((c) => ({ id: c.slug, name: c.name, sub: c.department, href: `/villes/${c.slug}`, lng: c.longitude, lat: c.latitude, v: c.scores[scoreKey] }));
    } else {
      const groups = new Map<string, CityLight[]>();
      for (const c of metro) {
        // Lyon and the Rhône are two authorities on one Insee code: one volume.
        const key = view === "regions" ? c.region : c.inseeCode.slice(0, 2);
        groups.set(key, [...(groups.get(key) ?? []), c]);
      }
      raw = [...groups].map(([key, list]) => {
        const name = view === "regions" ? key : key === "69" ? "Rhône" : list[0].department;
        const slug = regionToSlug(view === "regions" ? key : key === "69" && list.some((c) => c.department !== "Rhône") ? list.find((c) => c.department !== "Rhône")!.department : list[0].department);
        return {
          id: key, name, sub: `moyenne de ${count(list.length)}`, href: view === "regions" ? `/regions/${slug}` : `/departements/${slug}`,
          codes: [...new Set(list.map((c) => c.inseeCode.slice(0, 2)))], v: list.reduce((s, c) => s + c.scores[scoreKey], 0) / list.length,
        };
      });
    }
    const lo = Math.min(...raw.map((r) => r.v)), hi = Math.max(...raw.map((r) => r.v));
    const items3D: Item3D[] = raw.map(({ v, ...r }) => ({ ...r, h: hi > lo ? ((v - lo) / (hi - lo)) ** (view === "villes" ? 1.6 : 1) : 0.5, value: `${fr(v)}/10`, color: scoreColor(Math.round(v * 10) / 10) })); // the tier of the value shown
    const order = [...raw].sort((a, b) => b.v - a.v).map((r) => r.id);
    const landmarks = view === "villes" ? ["paris", "lyon", "marseille", "toulouse", "bordeaux", "lille", "nantes", "strasbourg", "nice", "rennes"] : [];
    return { items3D, labels3D: [...new Set([...order.slice(0, view === "regions" ? 13 : 6), ...landmarks.filter((s) => order.includes(s))])] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cities, scoreKey, view, leanFilter, leanMeta]);

  const onActive3D = useCallback((id: string | null) => setHover(id ? { slug: id, x: 0, y: 0 } : null), []);
  const no3D = useCallback(() => setHas3D(false), []);

  const hovered = hover ? cities.find((c) => c.slug === hover.slug) : null;
  const rentT2 = hovered ? rentT2BySlug[hovered.slug] : undefined;
  const currentLabel = SCORE_OPTIONS.find((o) => o.key === scoreKey)?.label ?? "Score global";

  return (
    <div className="space-y-6">
      {/* Score chips */}
      <div className="flex flex-wrap gap-2 justify-center">
        {SCORE_OPTIONS.map(({ key, label, emoji }) => {
          const active = scoreKey === key;
          return (
            <button
              key={key}
              onClick={() => setScoreKey(key)}
              className={
                "rounded-full px-4 py-1.5 text-sm font-medium transition-all border " +
                (active
                  ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-md shadow-[var(--accent)]/30"
                  : "bg-white/70 backdrop-blur text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)]/40 hover:text-[var(--text-primary)]")
              }
            >
              <span className="mr-1.5">{emoji}</span>
              {label}
            </button>
          );
        })}
      </div>

      {/* Political-lean filter (2022 presidential 1st round · indicative) */}
      <div className="flex flex-wrap gap-2 justify-center items-center">
        <span className="text-xs text-[var(--text-tertiary)] mr-1">Orientation politique :</span>
        <button
          onClick={() => setLeanFilter("")}
          aria-pressed={leanFilter === ""}
          className={
            "rounded-full px-3 py-1 text-xs font-medium transition-all border " +
            (leanFilter === ""
              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
              : "bg-white/70 backdrop-blur text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)]/40")
          }
        >
          Toutes
        </button>
        {leanMeta.options.map((b) => (
          <button
            key={b}
            onClick={() => setLeanFilter(leanFilter === b ? "" : b)}
            aria-pressed={leanFilter === b}
            className="rounded-full px-3 py-1 text-xs font-medium transition-all border flex items-center gap-1.5"
            style={
              leanFilter === b
                ? { backgroundColor: leanMeta.colors[b], borderColor: leanMeta.colors[b], color: "#fff" }
                : { borderColor: "var(--border)", color: "var(--text-secondary)" }
            }
          >
            <span className="inline-block h-2 w-2 rounded-sm" style={{ backgroundColor: leanFilter === b ? "rgba(255,255,255,0.9)" : leanMeta.colors[b] }} />
            {leanMeta.labels.fr[b]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Map */}
        <div
          ref={mapRef}
          className="group relative rounded-3xl border border-[#312E81]/50 shadow-2xl shadow-[var(--accent)]/20 p-4 sm:p-6 overflow-hidden"
          style={{
            ["--mx" as never]: "50%",
            ["--my" as never]: "50%",
            background:
              "radial-gradient(ellipse 80% 100% at 50% 0%, #3B34A8 0%, #251D72 50%, #170F3D 100%)",
          }}
        >
          {/* Aurora glow */}
          <div className="pointer-events-none absolute inset-0 rounded-3xl" aria-hidden>
            <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#6366F1]/35 blur-[120px]" />
            <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-[#EC4899]/22 blur-[100px]" />
            <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#06B6D4]/22 blur-[100px]" />
          </div>

          {/* Cursor spotlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background:
                "radial-gradient(420px circle at var(--mx) var(--my), rgba(165,180,252,0.28), transparent 65%)",
            }}
          />
          <div className="grain rounded-3xl" style={{ opacity: 0.18, mixBlendMode: "overlay" }} />

          <div className="relative">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] uppercase tracking-widest text-[#C7D2FE] font-semibold">
                {currentLabel} · {view === "regions" ? `${regionAgg.length} régions` : view === "departements" ? `${deptAgg.length} départements` : `${sorted.length} villes`}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* Villes / Régions layer toggle */}
                <div className="inline-flex rounded-full border border-[#A5B4FC]/20 bg-white/5 p-0.5 text-[10px] font-bold uppercase tracking-widest">
                  {(["villes", "departements", "regions"] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => { setView(v); setHover(null); }}
                      className={
                        "rounded-full px-2.5 py-1 transition-all " +
                        (view === v ? "bg-[#A5B4FC]/25 text-white" : "text-[#C7D2FE]/80 hover:text-white")
                      }
                      aria-pressed={view === v}
                    >
                      {v === "villes" ? "Villes" : v === "departements" ? "Départements" : "Régions"}
                    </button>
                  ))}
                </div>
                {has3D && (
                  <div className="inline-flex rounded-full border border-[#A5B4FC]/20 bg-white/5 p-0.5 text-[10px] font-bold uppercase tracking-widest">
                    {([false, true] as const).map((on) => (
                      <button
                        key={String(on)}
                        onClick={() => { setWant3D(on); setHover(null); }}
                        aria-pressed={want3D === on}
                        aria-label={on ? "Vue 3D" : "Vue 2D"}
                        className={
                          "rounded-full px-2.5 py-1 transition-all " +
                          (want3D === on ? "bg-gradient-to-r from-[#6366F1] to-[#DB2777] text-white" : "text-[#C7D2FE]/80 hover:text-white")
                        }
                      >
                        {on ? "3D" : "2D"}
                      </button>
                    ))}
                  </div>
                )}
                <div
                  key={scoreKey}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A5B4FC]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white ring-1 ring-[#A5B4FC]/30"
                  style={{ animation: "carte-axis-pop 0.45s cubic-bezier(.34,1.56,.64,1) both" }}
                >
                  {SCORE_OPTIONS.find((o) => o.key === scoreKey)?.emoji}{" "}
                  <span>Coloriage : {currentLabel}</span>
                </div>
              </div>
            </div>

            {is3D ? (
              <LazyFrance3D
                items={items3D}
                labelIds={labels3D}
                ariaLabel={`Carte de France en 3D : ${currentLabel}. Les mêmes notes sont dans la vue 2D et dans la liste.`}
                onActive={onActive3D}
                onUnavailable={no3D}
              />
            ) : (
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto"
              role="img"
              aria-label="Carte de France des villes"
            >
              <defs>
                <radialGradient id="cFranceFill" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#C7D2FE" stopOpacity="0.22" />
                  <stop offset="60%" stopColor="#818CF8" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.08" />
                </radialGradient>
                <linearGradient id="cFranceStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="50%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
                <filter id="cDotGlow" x="-150%" y="-150%" width="400%" height="400%">
                  <feGaussianBlur stdDeviation="3" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="cBorderGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" />
                </filter>
                <filter id="cFranceShadow" x="-10%" y="-10%" width="120%" height="130%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
                  <feOffset dx="0" dy="8" result="offsetblur" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.45" />
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <clipPath id="cFranceClip">
                  <path d={BORDER_PATH} />
                  <path d={CORSICA_PATH} />
                </clipPath>
              </defs>

              {/* Heat layer (top cities for current metric) */}
              {view === "villes" && <CarteHeatLayer cities={heatCities} scoreKey={scoreKey} />}

              {/* France shape */}
              <path
                d={BORDER_PATH}
                fill="url(#cFranceFill)"
                stroke="url(#cFranceStroke)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 4400,
                  strokeDashoffset: mounted ? 0 : 4400,
                  transition: "stroke-dashoffset 2.4s cubic-bezier(0.2, 0.7, 0.2, 1)",
                  filter: "url(#cFranceShadow)",
                }}
              />
              <path
                d={BORDER_PATH}
                fill="none"
                stroke="rgba(165,180,252,0.50)"
                strokeWidth="6"
                strokeLinejoin="round"
                filter="url(#cBorderGlow)"
              />

              {/* Corsica shape */}
              <path
                d={CORSICA_PATH}
                fill="url(#cFranceFill)"
                stroke="url(#cFranceStroke)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 700,
                  strokeDashoffset: mounted ? 0 : 700,
                  transition: "stroke-dashoffset 2.4s cubic-bezier(0.2, 0.7, 0.2, 1)",
                  filter: "url(#cFranceShadow)",
                }}
              />
              <path
                d={CORSICA_PATH}
                fill="none"
                stroke="rgba(165,180,252,0.50)"
                strokeWidth="6"
                strokeLinejoin="round"
                filter="url(#cBorderGlow)"
              />

              {/* Pulsing rings for top tier */}
              {view === "villes" && dots
                .filter((d) => d.score >= 7.5)
                .map((d, i) => (
                  <g key={`r-${d.slug}`} pointerEvents="none">
                    <circle cx={d.x} cy={d.y} r={d.r * 2.5} fill="none" stroke={d.color} strokeWidth="1.5" opacity="0.45">
                      <animate attributeName="r" values={`${d.r * 2};${d.r * 5};${d.r * 2}`} dur="2.8s" begin={`${(i * 0.15).toFixed(2)}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.55;0;0.55" dur="2.8s" begin={`${(i * 0.15).toFixed(2)}s`} repeatCount="indefinite" />
                    </circle>
                  </g>
                ))}

              {/* Clickable city marks */}
              <style>{`
                @keyframes carte-axis-pop {
                  0% { transform: scale(0.85); opacity: 0; }
                  60% { transform: scale(1.08); opacity: 1; }
                  100% { transform: scale(1); opacity: 1; }
                }
                .carte-dot circle { transition: fill 0.35s ease-out, r 0.45s cubic-bezier(.34,1.56,.64,1); }
              `}</style>

              {view === "regions"
                ? /* Region aggregate bubbles */
                  regionAgg.map((rg) => (
                    <a
                      key={rg.region}
                      href={`/regions/${rg.slug}`}
                      aria-label={`Région ${rg.region} — score moyen ${rg.avg.toFixed(1)} sur 10 (${rg.n} villes)`}
                      className="cursor-pointer carte-dot"
                      style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.5s ease" }}
                    >
                      <circle cx={rg.x} cy={rg.y} r={rg.r * 1.7} fill={rg.color} opacity="0.18" filter="url(#cDotGlow)" />
                      <circle cx={rg.x} cy={rg.y} r={rg.r} fill={rg.color} opacity="0.85" stroke="white" strokeWidth="1.5" />
                      <text
                        x={rg.x}
                        y={rg.y + 4}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="800"
                        fill="white"
                        style={{ paintOrder: "stroke", stroke: "#170F3D", strokeWidth: 3, strokeLinejoin: "round" }}
                      >
                        {rg.avg.toFixed(1)}
                      </text>
                      <text
                        x={rg.x}
                        y={rg.y + rg.r + 13}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#E0E7FF"
                        style={{ paintOrder: "stroke", stroke: "#170F3D", strokeWidth: 3.5, strokeLinejoin: "round" }}
                      >
                        {rg.region}
                      </text>
                    </a>
                  ))
                : view === "departements"
                ? /* Department aggregate bubbles — value inside, name in tooltip */
                  deptAgg.map((dg) => (
                    <a
                      key={dg.dept}
                      href={`/departements/${dg.slug}`}
                      aria-label={`Département ${dg.dept} — score moyen ${dg.avg.toFixed(1)} sur 10 (${dg.n} ville${dg.n > 1 ? "s" : ""})`}
                      className="cursor-pointer carte-dot"
                      style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.5s ease" }}
                    >
                      <title>{`${dg.dept} · ${dg.avg.toFixed(1)}/10 · ${dg.n} ville${dg.n > 1 ? "s" : ""}`}</title>
                      <circle cx={dg.x} cy={dg.y} r={dg.r * 1.5} fill={dg.color} opacity="0.15" filter="url(#cDotGlow)" />
                      <circle cx={dg.x} cy={dg.y} r={dg.r} fill={dg.color} opacity="0.85" stroke="white" strokeWidth="1.2" />
                      <text
                        x={dg.x}
                        y={dg.y + 3}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="800"
                        fill="white"
                        style={{ paintOrder: "stroke", stroke: "#170F3D", strokeWidth: 2.5, strokeLinejoin: "round" }}
                      >
                        {dg.avg.toFixed(1)}
                      </text>
                    </a>
                  ))
                : /* City dots */
                  <CarteDotLayer dots={dots} mounted={mounted} onHover={setHover} />}

              {/* Hover label */}
              {hover && hovered && (
                <g pointerEvents="none">
                  <circle cx={hover.x} cy={hover.y} r={14} fill="none" stroke={scoreColor(hovered.scores[scoreKey])} strokeWidth="2" opacity="0.7">
                    <animate attributeName="r" values="12;20;12" dur="1.4s" repeatCount="indefinite" />
                  </circle>
                  <text
                    x={hover.x}
                    y={hover.y - 16}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="white"
                    style={{ paintOrder: "stroke", stroke: "#170F3D", strokeWidth: 4, strokeLinejoin: "round" }}
                  >
                    {hovered.name}
                  </text>
                </g>
              )}
            </svg>
            )}
          </div>

          {/* Legend */}
          <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="text-[#C7D2FE]">Score :</span>
            {[
              { c: "#EF4444", l: "< 4.0" },
              { c: "#F97316", l: "4.0–5.0" },
              { c: "#F59E0B", l: "5.0–6.0" },
              { c: "#84CC16", l: "6.0–7.0" },
              { c: "#16A34A", l: "7.0–7.5" },
              { c: "#A855F7", l: "≥ 7.5 ✦" },
            ].map((s) => (
              <span key={s.l} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.c, boxShadow: `0 0 10px ${s.c}` }} />
                <span className="text-[#E0E7FF] font-mono-data">{s.l}</span>
              </span>
            ))}
            <span className="ml-auto text-[#C7D2FE]">
              {is3D
                ? `Hauteur : de la note la plus basse à la plus haute, écarts accentués · couleur : note${view === "villes" ? "" : " moyenne"} · contours IGN`
                : view === "regions"
                ? "Vue régions — bulle = score moyen · cliquez pour ouvrir la région"
                : view === "departements"
                ? "Vue départements — bulle = score moyen · survolez pour le nom, cliquez pour ouvrir"
                : "Cliquez sur un point pour ouvrir la fiche"}
            </span>
          </div>

          <DromStrip cities={cities} />
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {hovered ? (
            <Link
              href={`/villes/${hovered.slug}`}
              className="block rounded-2xl bg-white overflow-hidden ring-1 ring-[#C7D2FE] shadow-lg shadow-[#4F46E5]/15 transition-shadow hover:shadow-xl"
            >
              <div className="grad-head-5 px-5 py-3.5">
                <div className="text-xs text-white/85 mb-0.5">
                  {hovered.region} · {hovered.department}
                </div>
                <h3 className="text-lg font-bold text-white">{hovered.name}</h3>
              </div>
              <div className="p-5 pt-4">
              <div className="inline-flex items-baseline gap-1 rounded-2xl bg-[#EEF2FF] px-3 py-1.5 text-3xl font-black font-mono-data mb-3" style={{ color: scoreColor(hovered.scores[scoreKey]) }}>
                {hovered.scores[scoreKey].toFixed(1)}
                <span className="text-sm font-normal text-[var(--text-tertiary)]">/10</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {(["global", "nature", "cost", "safety", "transport", "culture"] as ScoreKey[]).map((k) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="w-16 text-[var(--text-secondary)] capitalize">{k}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#EEF2FF] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(hovered.scores[k] / 10) * 100}%`,
                          background: scoreColor(hovered.scores[k]),
                        }}
                      />
                    </div>
                    <span className="font-mono-data font-semibold w-8 text-right" style={{ color: scoreColor(hovered.scores[k]) }}>
                      {hovered.scores[k].toFixed(1)}
                    </span>
                  </div>
                ))}
                {rentT2 != null && (
                  <div className="flex justify-between pt-2 mt-1 border-t border-[var(--border)]">
                    <span className="text-[var(--text-secondary)]">Loyer T2</span>
                    <span className="font-semibold text-[var(--text-primary)]">{rentT2}€/mois</span>
                  </div>
                )}
              </div>
              <div className="mt-4 text-center rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#DB2777] text-white text-xs font-semibold py-2">
                Voir la fiche complète →
              </div>
              </div>
            </Link>
          ) : (
            <div className="rounded-2xl bg-white overflow-hidden ring-1 ring-[#C7D2FE] shadow-lg shadow-[#4F46E5]/10">
              <div className="grad-head-0 flex items-center gap-2.5 px-4 py-3">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 text-base ring-1 ring-white/40" aria-hidden>🏆</span>
                <p className="text-sm font-bold tracking-tight min-w-0">
                  Top 10 <span className="font-medium text-white/85">· {currentLabel}</span>
                </p>
              </div>
              <div className="space-y-1 p-3">
                {sorted.slice(0, 10).map((city, i) => (
                  <Link
                    key={city.slug}
                    href={`/villes/${city.slug}`}
                    className={`flex items-center gap-3 group rounded-xl px-2 py-1.5 transition-colors hover:bg-[#EEF2FF] ${i < 3 ? "bg-gradient-to-r from-[#FDF2F8] to-white" : ""}`}
                    onMouseEnter={() => {
                      const [x, y] = project(city.longitude, city.latitude);
                      setHover({ slug: city.slug, x, y });
                    }}
                    onMouseLeave={() => setHover(null)}
                  >
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-bold font-mono-data ${
                        i < 3 ? "grad-head-1" : "bg-[#EEF2FF] text-[#3730A3]"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                      {city.name}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 ring-1 ring-[#E0E7FF] text-sm font-bold font-mono-data text-[var(--text-primary)]">
                      <span className="h-2 w-2 rounded-full" style={{ background: scoreColor(city.scores[scoreKey]) }} aria-hidden />
                      {city.scores[scoreKey].toFixed(1)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Link
              href="/departements#relief"
              className="rounded-xl bg-gradient-to-r from-[#EDE9FE] to-[#FCE7F3] ring-1 ring-[#DDD6FE] px-4 py-2.5 text-sm text-center font-semibold text-[#6D28D9] hover:ring-[#A78BFA] transition-shadow"
            >
              Prix, loyers et soleil en 3D →
            </Link>
            <Link
              href="/classements"
              className="rounded-xl bg-gradient-to-r from-[#E0F2FE] to-[#ECFEFF] ring-1 ring-[#A5F3FC] px-4 py-2.5 text-sm text-center font-semibold text-[#0E7490] hover:ring-[#22D3EE] transition-shadow"
            >
              Classements thématiques →
            </Link>
            <Link
              href="/city-match"
              className="rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#DB2777] px-4 py-2.5 text-sm text-center text-white shadow-md shadow-[#7C3AED]/25 hover:shadow-lg transition-shadow font-semibold"
            >
              ✨ Quiz : trouver ma ville →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
