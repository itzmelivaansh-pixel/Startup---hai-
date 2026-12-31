"use client";

import { ImagePlus } from "@/components/ui/icons";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { readImage } from "@/lib/image";

export function ImageField({ label, value, onChange, max = 1000 }: { label: string; value?: string; onChange: (src: string | undefined) => void; max?: number }) {
  const [error, setError] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element -- local preview
        <img src={value} alt="" className="size-14 rounded-md object-cover" />
      )}
      <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-card px-4 font-semibold focus-within:outline-2 focus-within:outline-ring hover:bg-border">
        <ImagePlus className="size-5" />{value ? `Change ${label}` : `Add ${label}`}
        <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) try { onChange(await readImage(file, max)); setError(""); } catch (err) { setError((err as Error).message); }
        }} />
      </label>
      {value && <Button variant="ghost" onClick={() => onChange(undefined)}>Remove</Button>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
