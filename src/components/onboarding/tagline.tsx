"use client";

import { useEffect, useRef } from "react";

/** Large lines that light up word by word as they scroll into view. */
export function Tagline({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const words = ref.current!.querySelectorAll<HTMLElement>("[data-word]");
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).style.opacity = "1"; seen.unobserve(e.target); }
    }, { rootMargin: "0px 0px -25% 0px" });
    words.forEach((w) => seen.observe(w));
    return () => seen.disconnect();
  }, []);
  const before = lines.map((_, n) => lines.slice(0, n).join(" ").split(" ").filter(Boolean).length);
  return (
    <h2 ref={ref} className="heading-2 lg:heading-1">
      {lines.map((line, n) => (
        <span key={line} className="block">
          {line.split(" ").map((word, i) => (
            <span key={i}>{i > 0 && " "}<span data-word className="opacity-30 transition-opacity motion-reduce:opacity-100" style={{ transitionDelay: `${(before[n] + i) * 60}ms` }}>{word}</span></span>
          ))}
        </span>
      ))}
    </h2>
  );
}
