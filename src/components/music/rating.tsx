"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const heights = [44, 58, 72, 86, 100];

function Bars({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-4 w-8 items-end gap-[8%]", className)}>
      {heights.map((h, i) => (
        <span key={h} className="relative flex-1 overflow-hidden rounded-[1px] bg-input" style={{ height: `${h}%` }}>
          <span className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${Math.min(1, Math.max(0, value - i)) * 100}%` }} />
        </span>
      ))}
    </span>
  );
}

/** Ratings read as a level meter: five bars, half steps, louder is better. */
export function Rating({ value, className, showNumber = true }: { value: number; className?: string; showNumber?: boolean }) {
  return (
    <span className={cn("relative inline-flex items-center gap-2 align-middle", className)}>
      <Bars value={value} />
      <span className={cn("font-semibold tabular-nums", !showNumber && "sr-only")}>{value.toFixed(1)}<span className="sr-only"> out of 5</span></span>
    </span>
  );
}

export function RatingInput({ value, onChange, className, label }: { value: number; onChange: (n: number) => void; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const at = (x: number) => {
    const box = ref.current!.getBoundingClientRect();
    return Math.min(5, Math.max(0.5, Math.ceil(((x - box.left) / box.width) * 10) / 2));
  };
  const shown = preview ?? value;
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div ref={ref} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={5} aria-valuenow={value}
        aria-valuetext={value ? `${value} out of 5` : "Not rated"} className="cursor-pointer touch-none rounded-sm py-1"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setPreview(at(e.clientX)); }}
        onPointerMove={(e) => setPreview(at(e.clientX))}
        onPointerUp={(e) => { onChange(at(e.clientX)); if (e.pointerType !== "mouse") setPreview(null); }}
        onPointerLeave={() => setPreview(null)}
        onPointerCancel={() => setPreview(null)}
        onKeyDown={(e) => {
          const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key];
          if (!step) return;
          e.preventDefault();
          onChange(Math.min(5, Math.max(0.5, value + step)));
        }}>
        <Bars value={shown} className="h-12 w-36" />
      </div>
      <span className="type-wide min-w-14 text-3xl tabular-nums" aria-hidden>{shown ? shown.toFixed(1) : "–"}</span>
    </div>
  );
}

export function Distribution({ shares }: { shares: number[] }) {
  const max = Math.max(...shares);
  return (
    <div className="flex h-24 items-end gap-1.5" role="img" aria-label={`Rating spread: ${shares.map((s, i) => `${i + 1} out of 5, ${Math.round(s * 100)} percent`).join("; ")}`}>
      {shares.map((s, i) => (
        <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1 text-center">
          <div className="origin-bottom rounded-[1px] bg-muted-foreground/45" style={{ height: `${(s / max) * 74}%`, minHeight: 2 }} />
          <span className="text-sm text-muted-foreground">{i + 1}</span>
        </div>
      ))}
    </div>
  );
}
