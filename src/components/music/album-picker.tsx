"use client";

import { Check, X } from "@/components/ui/icons";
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
              <button type="button" onClick={() => pick(a.id)} aria-label={`Remove ${a.title}`} className="flex max-w-sm items-center gap-2 h-11 rounded-md bg-card pr-3 pl-1 text-sm hover:bg-border">
                <AlbumArt album={a} size={250} className="size-8 shrink-0" /><span className="truncate">{a.title}</span><X className="size-4 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={cn("grid max-h-[50dvh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4", className)}>
        {list.map((a) => {
          const on = value.includes(a.id);
          return (
            <button key={a.id} type="button" aria-pressed={on} disabled={full && !on} onClick={() => pick(a.id)} aria-label={`${a.title} by ${creditOf(a)}`} className="group min-w-0 text-left disabled:opacity-50">
              <span className="relative block">
                <AlbumArt album={a} size={250} className={on ? "outline-2 outline-offset-2 outline-primary" : ""} />
                {on && <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
              </span>
              <span className="mt-2 block truncate text-sm group-hover:text-primary">{a.title}</span>
            </button>
          );
        })}
      </div>
      {q && !list.length && <p className="text-muted-foreground">No album in the catalogue matches “{q}”.</p>}
    </div>
  );
}
