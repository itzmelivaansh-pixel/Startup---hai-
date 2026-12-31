"use client";

import Link from "next/link";
import type { User } from "@/types";
import { AlbumArt } from "@/components/music/artwork";
import { creditOf, pickAlbums } from "@/lib/selectors";
import { cn } from "@/lib/utils";

/** Favourite albums as one artwork sheet. The first favourite gets the most room. */
export function MusicalIdentity({ user }: { user: User }) {
  const all = pickAlbums([...new Set([...user.topIds, ...user.favouriteIds])]);
  // Nine or five albums fill the sheet exactly, so it never shows a gap.
  const list = all.slice(0, all.length >= 9 ? 9 : 5);
  if (!list.length) return null;
  const lead = list.length >= 5;
  return (
    <div className={cn("grid gap-2 self-start", lead ? "grid-cols-4" : "grid-cols-2")}>
      {list.map((a, i) => (
        <Link key={a.id} href={`/albums/${a.id}`} title={`${a.title}, ${creditOf(a)}`} className={cn("group", lead && i === 0 && "col-span-2 row-span-2")}>
          <AlbumArt album={a} />
        </Link>
      ))}
    </div>
  );
}

/** Top five as a numbered list: the lettering does the work. */
export function TopFive({ user }: { user: User }) {
  return (
    <ol className="space-y-4">
      {pickAlbums(user.topIds).map((a, i) => (
        <li key={a.id}>
          <Link href={`/albums/${a.id}`} className="group flex items-center gap-4">
            <span className="type-wide w-8 shrink-0 text-3xl tabular-nums">{i + 1}</span>
            <AlbumArt album={a} size={250} className="size-14 shrink-0" />
            <span className="min-w-0">
              <span className="heading-5 block truncate group-hover:text-primary">{a.title}</span>
              <span className="block truncate text-sm text-muted-foreground">{creditOf(a)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
