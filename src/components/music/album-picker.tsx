"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { ID } from "@/types";
import { AlbumArt } from "@/components/music/artwork";
import { Input } from "@/components/ui/input";
import { albums, creditOf, pickAlbums, search } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Props { value: ID[]; onChange: (ids: ID[]) => void; max?: number; first?: ID[]; className?: string }

export function AlbumPicker({ value, onChange, max = 50, first = [], className }: Props) {
  const store = useStore();
  const [q, setQ] = useState("");
  const full = value.length >= max && max > 1;
  const list = q ? search(store, q).albums : [...pickAlbums(first), ...albums.filter((a) => !first.includes(a.id))];
  const pick = (id: ID) => {
    if (value.includes(id)) onChange(value.filter((x) => x !== id));
    else if (max === 1) onChange([id]);
    else if (!full) onChange([...value, id]);
  };
  return (
    <div className="space-y-3">
      <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search albums or artists" aria-label="Search albums" />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {pickAlbums(value).map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => pick(a.id)} aria-label={`Remove ${a.title}`} className="flex max-w-56 items-center gap-2 rounded-md bg-secondary py-1 pr-2 pl-1 text-sm hover:bg-input">
                <AlbumArt album={a} className="size-7 shrink-0" /><span className="truncate">{a.title}</span><X className="size-3.5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={cn("grid max-h-80 grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4", className)}>
        {list.map((a) => {
          const on = value.includes(a.id);
          return (
            <button key={a.id} type="button" aria-pressed={on} disabled={full && !on} onClick={() => pick(a.id)} aria-label={`${a.title} by ${creditOf(a)}`} className="min-w-0 text-left disabled:opacity-35">
              <span className="relative block">
                <AlbumArt album={a} className={on ? "outline-3 outline-offset-1 outline-primary" : ""} />
                {on && <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
              </span>
              <span className="mt-1 block truncate text-sm">{a.title}</span>
            </button>
          );
        })}
      </div>
      {q && !list.length && <p className="text-muted-foreground">No album in the catalogue matches “{q}”.</p>}
    </div>
  );
}
