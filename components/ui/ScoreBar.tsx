"use client";
import { useEffect, useRef, useState } from "react";
import { cn, scoreBarColor } from "@/lib/utils";
import { num1 } from "@/lib/serp-lead";

interface ScoreBarProps {
  label: string;
  score: number;
  max?: number;
  className?: string;
}

export function ScoreBar({ label, score, max = 10, className }: ScoreBarProps) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const pct = Math.min(100, (score / max) * 100);
  const color = scoreBarColor(score);

  return (
    <div ref={ref} className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="text-[var(--text-secondary)]">{label}</span>
        <span className="font-mono-data font-semibold text-[var(--text-primary)]">
          {num1(score)}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-700 ease-out", color)}
          style={{ width: animated ? `${pct}%` : "0%" }}
        />
      </div>
    </div>
  );
}
