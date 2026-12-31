"use client";

import Link from "next/link";
import type { Album } from "@/types";
import { AlbumArt } from "@/components/music/artwork";
import { Rating } from "@/components/music/rating";
import { creditOf, getRating } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function AlbumCard({ album }: { album: Album }) {
  const { average } = getRating(useStore(), album);
  return (
    <Link href={`/albums/${album.id}`} className="group block min-w-0">
      <AlbumArt album={album} />
      <p className="mt-2.5 truncate font-semibold group-hover:text-primary">{album.title}</p>
      <p className="truncate text-sm text-muted-foreground">{creditOf(album)}, {album.year}</p>
      <Rating value={average} className="mt-1 text-sm" />
    </Link>
  );
}

export const AlbumGrid = ({ albums, className }: { albums: Album[]; className?: string }) => (
  <div className={cn("grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", className)}>
    {albums.map((a) => <AlbumCard key={a.id} album={a} />)}
  </div>
);

/** Scrolls sideways on phones, sits as a row on larger screens. */
export const AlbumRow = ({ albums }: { albums: Album[] }) => (
  <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-5">
    {albums.map((a, i) => <div key={a.id} className={cn("w-40 shrink-0 snap-start scroll-ml-4 sm:w-auto", i > 3 && "sm:max-lg:hidden")}><AlbumCard album={a} /></div>)}
  </div>
);

export function AlbumLine({ album, children }: { album: Album; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/albums/${album.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <AlbumArt album={album} className="size-14 shrink-0" />
        <span className="min-w-0">
          <span className="block truncate font-semibold group-hover:text-primary">{album.title}</span>
          <span className="block truncate text-sm text-muted-foreground">{creditOf(album)}, {album.year}</span>
        </span>
      </Link>
      {children}
    </div>
  );
}
