import { cn } from "@/lib/utils";

/** The A sits in a box, the way a side is marked on a cassette label. */
export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn("type-wide inline-flex items-center gap-[0.3em] text-2xl", className)} aria-label="SIDE A">
    <span aria-hidden>SIDE</span>
    <span aria-hidden className="grid h-[1.3em] w-[1.3em] place-items-center bg-primary pt-[0.06em] text-primary-foreground">A</span>
  </span>
);
