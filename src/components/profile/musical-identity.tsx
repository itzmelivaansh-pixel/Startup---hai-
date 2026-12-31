"use client";

import Link from "next/link";
import type { User } from "@/types";
import { AlbumArt, toneOf } from "@/components/music/artwork";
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
    <div className={cn("grid gap-1", lead ? "grid-cols-4 self-start" : "grid-cols-2 self-start")}>
      {list.map((a, i) => (
        <Link key={a.id} href={`/albums/${a.id}`} title={`${a.title}, ${creditOf(a)}`}
          className={cn("transition-opacity hover:opacity-80", lead && i === 0 && "col-span-2 row-span-2")}>
          <AlbumArt album={a} className="rounded-none" />
        </Link>
      ))}
    </div>
  );
}

/** Top five, stacked like cassettes on a shelf: spine lettering, number one at the top. */
export function TopFive({ user }: { user: User }) {
  return (
    <ol className="space-y-1">
      {pickAlbums(user.topIds).map((a, i) => (
        <li key={a.id}>
          <Link href={`/albums/${a.id}`} className="group flex h-14 items-stretch overflow-hidden rounded-[3px] bg-foreground text-background transition-transform duration-150 hover:translate-x-2">
            <span className="type-wide grid w-11 shrink-0 place-items-center text-xl text-white" style={{ background: toneOf(a.id) }}>{i + 1}</span>
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3">
              <span className="type-narrow truncate py-1 text-2xl leading-tight">{a.title}</span>
              <span className="max-w-[40%] shrink-0 truncate text-right text-sm leading-tight font-medium opacity-75">{creditOf(a)}</span>
            </span>
            <AlbumArt album={a} className="h-14 w-14 shrink-0 rounded-none" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
