"use client";

import { Suspense, lazy, useEffect, useRef, useState, type ComponentProps } from "react";
import type { France3D as Component } from "./France3D";

const France3D = lazy(() => import("./France3D").then((m) => ({ default: m.France3D })));

/**
 * Loads the renderer and the outlines (about 25 kB compressed) only when the
 * map comes near the screen, so the pages that carry it stay as light as before.
 */
export function LazyFrance3D(props: ComponentProps<typeof Component>) {
  const box = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setNear(true); }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  const blank = <div className="h-[calc(92vw+6rem)] max-h-[40rem] w-full sm:h-[38rem] sm:max-h-none" />;
  return <div ref={box}>{near ? <Suspense fallback={blank}><France3D {...props} /></Suspense> : blank}</div>;
}
