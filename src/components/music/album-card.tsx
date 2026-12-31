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
      <p className="mt-4 line-clamp-2 font-semibold group-hover:text-primary">{album.title}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{creditOf(album)}, {album.year}</p>
      <Rating value={average} className="mt-2 text-sm" />
    </Link>
  );
}

export const AlbumGrid = ({ albums, className }: { albums: Album[]; className?: string }) => (
  <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4", className)}>
    {albums.map((a) => <AlbumCard key={a.id} album={a} />)}
  </div>
);

/** Scrolls sideways on phones, sits as a row of four on larger screens. */
export const AlbumRow = ({ albums }: { albums: Album[] }) => (
  <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0">
    {albums.map((a) => <div key={a.id} className="w-40 shrink-0 snap-start scroll-ml-4 md:w-auto"><AlbumCard album={a} /></div>)}
  </div>
);

export function AlbumLine({ album, children }: { album: Album; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <Link href={`/albums/${album.id}`} className="group flex min-w-0 flex-1 items-center gap-4">
        <AlbumArt album={album} size={250} className="size-14 shrink-0" />
        <span className="min-w-0">
          <span className="line-clamp-2 font-semibold group-hover:text-primary">{album.title}</span>
          <span className="line-clamp-2 text-sm text-muted-foreground">{creditOf(album)}, {album.year}</span>
        </span>
      </Link>
      {children}
    </div>
  );
}
