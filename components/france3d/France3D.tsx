"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FranceScene, HOME_VIEW, type SceneData } from "./scene";

export interface Item3D {
  id: string;
  name: string;
  /** Shorter name for the label on the map. */
  short?: string;
  /** Value as shown to the reader, unit included. */
  value: string;
  sub?: string;
  href?: string;
  /** Height between 0 and 1. */
  h: number;
  color: string;
  /** An area: Insee codes of its departments. A column: its coordinates. */
  codes?: string[];
  lng?: number;
  lat?: number;
}

const COPY = {
  fr: {
    cw: "Tourner dans le sens horaire", ccw: "Tourner dans le sens antihoraire", zoomIn: "Zoomer", zoomOut: "Dézoomer",
    paris: "Île-de-France", home: "Vue d'ensemble", open: "Voir la page",
    hint: "Glissez pour tourner la carte, touchez un volume pour le détail.",
  },
  en: {
    cw: "Turn clockwise", ccw: "Turn counterclockwise", zoomIn: "Zoom in", zoomOut: "Zoom out",
    paris: "Paris area", home: "Whole country", open: "Open the page",
    hint: "Drag to turn the map, tap a volume for details.",
  },
} as const;

const BTN =
  "inline-flex h-11 min-w-11 sm:h-9 sm:min-w-9 items-center justify-center rounded-full border border-[#A5B4FC]/30 bg-[#170F3D]/70 px-2.5 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-[#4338CA]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * The 3D map itself: canvas, labels, tooltip and view buttons. The page owns
 * the data and the legend, and must also give the same values as text or links
 * (a canvas says nothing to a screen reader or a crawler).
 */
export function France3D({
  items,
  labelIds,
  locale = "fr",
  ariaLabel,
  stagger = true,
  onActive,
  onUnavailable,
}: {
  items: Item3D[];
  /** Items named on the map, most important first. */
  labelIds: string[];
  locale?: "fr" | "en";
  ariaLabel: string;
  /** Off when the values follow a slider: every volume moves at once. */
  stagger?: boolean;
  onActive?: (id: string | null) => void;
  /** WebGL is missing or was lost: the page falls back to its flat map. */
  onUnavailable: () => void;
}) {
  const t = COPY[locale];
  const wrap = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const scene = useRef<FranceScene | null>(null);
  const labels = useRef(new Map<string, HTMLDivElement>());
  const tip = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const current = active ? byId.get(active) : undefined;

  const live = useRef({ active, labelIds, onUnavailable, onActive });
  useEffect(() => { live.current = { active, labelIds, onUnavailable, onActive }; });

  const place = useCallback(() => {
    const s = scene.current, box = wrap.current;
    if (!s || !box) return;
    const W = box.clientWidth, H = box.clientHeight;
    const taken: Array<[number, number, number, number]> = [];
    for (const id of live.current.labelIds) {
      const el = labels.current.get(id);
      const a = el && s.anchor(id);
      if (!el || !a) continue;
      const w = el.offsetWidth, h = el.offsetHeight, x = a[0] * W - w / 2, y = a[1] * H - h - 9;
      const free = (W >= 420 || taken.length < 4) && x > 2 && x + w < W - 2 && y > 2 && a[1] < 0.98 && id !== live.current.active &&
        taken.every(([tx, ty, tw, th]) => x > tx + tw + 4 || x + w + 4 < tx || y > ty + th + 3 || y + h + 3 < ty);
      el.style.opacity = free ? "1" : "0";
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (free) taken.push([x, y, w, h]);
    }
    const card = tip.current, a = live.current.active && s.anchor(live.current.active);
    if (card && a) {
      const w = card.offsetWidth, h = card.offsetHeight;
      const x = Math.min(W - w - 6, Math.max(6, a[0] * W - w / 2));
      const y = a[1] * H - h - 14;
      card.style.transform = `translate(${x.toFixed(1)}px, ${(y < 6 ? Math.min(H - h - 6, a[1] * H + 18) : y).toFixed(1)}px)`;
    }
  }, []);

  // One scene for the life of the component.
  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    const s = FranceScene.create(el);
    if (!s) { live.current.onUnavailable(); return; }
    scene.current = s;
    s.onFrame = place;
    s.onLost = () => live.current.onUnavailable();
    const ro = new ResizeObserver(() => s.resize(box.clientWidth, box.clientHeight));
    ro.observe(box);
    s.resize(box.clientWidth, box.clientHeight);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.setView({ ...HOME_VIEW, yaw: -0.75, pitch: 1.15 });
      s.setView(HOME_VIEW, true);
    }
    return () => { ro.disconnect(); s.dispose(); scene.current = null; };
  }, [place]);

  useEffect(() => {
    const data: SceneData = { areas: [], columns: [] };
    for (const i of items) {
      if (i.codes) data.areas.push({ id: i.id, codes: i.codes, h: i.h, color: i.color });
      else if (i.lng !== undefined && i.lat !== undefined) data.columns.push({ id: i.id, lng: i.lng, lat: i.lat, h: i.h, color: i.color });
    }
    scene.current?.setData(data, !window.matchMedia("(prefers-reduced-motion: reduce)").matches, stagger);
  }, [items, stagger]);

  useEffect(() => { scene.current?.highlight(active); live.current.onActive?.(active); scene.current?.invalidate(); }, [active]);

  // Pointer: drag turns, a mouse shows on hover, a tap pins the card.
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const fingers = useRef(new Map<number, [number, number]>());
  const pinch = useRef<{ d: number; zoom: number } | null>(null);
  const at = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return scene.current?.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)?.id ?? null;
  };
  const spread = () => { const [a, b] = [...fingers.current.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };

  function onDown(e: React.PointerEvent) {
    const s = scene.current;
    if (!s || e.button > 0) return;
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.current.size === 2) { pinch.current = { d: spread(), zoom: s.getView().zoom }; drag.current = null; return; }
    const v = s.getView();
    drag.current = { x: e.clientX, y: e.clientY, yaw: v.yaw, pitch: v.pitch, moved: false };
  }
  function onMove(e: React.PointerEvent) {
    const s = scene.current;
    if (!s) return;
    if (fingers.current.has(e.pointerId)) fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current && fingers.current.size === 2) { s.setView({ zoom: (pinch.current.zoom * spread()) / pinch.current.d }); return; }
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 5) return;
      if (!d.moved) { d.moved = true; canvas.current?.setPointerCapture(e.pointerId); }
      // A finger moving up or down scrolls the page (touch-action: pan-y).
      s.setView({ yaw: d.yaw - dx * 0.007, ...(e.pointerType === "mouse" ? { pitch: d.pitch + dy * 0.005 } : {}) });
      return;
    }
    if (e.pointerType === "mouse" && !pinned) setActive(at(e));
  }
  function onUp(e: React.PointerEvent) {
    fingers.current.delete(e.pointerId);
    pinch.current = null;
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    const id = at(e);
    setActive(id);
    setPinned(id !== null);
  }
  function onCancel(e: React.PointerEvent) { fingers.current.delete(e.pointerId); pinch.current = null; drag.current = null; }

  const turn = (by: number) => { const s = scene.current; if (s) s.setView({ yaw: s.getView().yaw + by }, true); };
  const zoom = (by: number) => { const s = scene.current; if (s) s.setView({ zoom: s.getView().zoom * by }, true); };

  return (
    <div className="relative">
      <div ref={wrap} className="relative h-[92vw] max-h-[34rem] w-full overflow-hidden rounded-2xl sm:h-[33rem] sm:max-h-none">
        <canvas
          ref={canvas}
          role="img"
          aria-label={ariaLabel}
          className="absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
          onPointerLeave={() => { if (!pinned) setActive(null); }}
        />
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {labelIds.map((id) => {
            const i = byId.get(id);
            return i ? (
              <div
                key={id}
                ref={(el) => { if (el) labels.current.set(id, el); else labels.current.delete(id); }}
                className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-[#170F3D]/85 px-2 py-0.5 text-[11px] font-semibold text-white opacity-0 shadow-lg ring-1 ring-white/25"
              >
                {i.short ?? i.name} <span className="font-mono-data text-[#C7D2FE]">{i.value}</span>
              </div>
            ) : null;
          })}
        </div>
        {current && (
          <div
            ref={(el) => { tip.current = el; if (el) place(); }}
            className={`absolute left-0 top-0 z-10 max-w-[15rem] rounded-xl bg-white px-3 py-2 text-left shadow-2xl ring-1 ring-[#C7D2FE] ${pinned ? "" : "pointer-events-none"}`}
          >
            <p className="text-sm font-bold leading-tight text-[var(--text-primary)]">{current.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-primary)]">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: current.color }} aria-hidden />
              <span className="font-mono-data font-bold">{current.value}</span>
            </p>
            {current.sub && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{current.sub}</p>}
            {pinned && current.href && (
              <a href={current.href} className="mt-1 inline-flex min-h-8 items-center text-xs font-bold text-[var(--accent)] underline underline-offset-2">
                {t.open} →
              </a>
            )}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        <button type="button" className={BTN} aria-label={t.cw} title={t.cw} onClick={() => turn(0.5)}>↻</button>
        <button type="button" className={BTN} aria-label={t.ccw} title={t.ccw} onClick={() => turn(-0.5)}>↺</button>
        <button type="button" className={BTN} aria-label={t.zoomOut} title={t.zoomOut} onClick={() => zoom(1 / 1.35)}>−</button>
        <button type="button" className={BTN} aria-label={t.zoomIn} title={t.zoomIn} onClick={() => zoom(1.35)}>+</button>
        <button
          type="button"
          className={`${BTN} px-3.5`}
          onClick={() => { if (zoomed) scene.current?.setView(HOME_VIEW, true); else scene.current?.focusParis(); setZoomed(!zoomed); }}
        >
          {zoomed ? t.home : t.paris}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-[#C7D2FE]">{t.hint}</p>
    </div>
  );
}
