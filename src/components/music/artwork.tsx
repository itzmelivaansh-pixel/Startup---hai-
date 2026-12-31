"use client";

import Link from "next/link";
import { useState } from "react";
import type { Album, Artist } from "@/types";
import { artAt } from "@/lib/artwork-match";
import { albums, creditOf } from "@/lib/selectors";
import { useArtwork } from "@/lib/use-artwork";
import { cn } from "@/lib/utils";

type Size = 250 | 500 | 1000;
const picture = "absolute inset-0 size-full object-cover transition-[opacity,scale] group-hover:scale-103";

/** Shows official artwork when found. Until then, a plain labelled tile, never an imitation cover. */
export function AlbumArt({ album, className, eager, size = 500 }: { album: Album; className?: string; eager?: boolean; size?: Size }) {
  const art = useArtwork("album", album.id);
  const [ready, setReady] = useState("");
  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-md bg-border [container-type:size]", className)}>
      <div aria-hidden className="absolute inset-0 flex flex-col justify-between p-[8cqw]">
        <span className="type-cover line-clamp-4 text-[17cqw] [overflow-wrap:anywhere]">{album.title}</span>
        <span className="truncate text-[8cqw] leading-tight text-muted-foreground">{creditOf(album)}</span>
      </div>
      {art && (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalogue artwork, already sized by the provider
        <img src={artAt(art.src, size)} alt={`${album.title} cover`} loading={eager ? "eager" : "lazy"} onLoad={() => setReady(art.src)}
          className={cn(picture, ready === art.src ? "opacity-100" : "opacity-0")} />
      )}
    </div>
  );
}

/** Artists are round, so they never read as an album. */
export function ArtistImage({ artist, className, size = 500 }: { artist: Artist; className?: string; size?: Size }) {
  const photo = useArtwork("artist", artist.id);
  const [ready, setReady] = useState("");
  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-full bg-border [container-type:size]", className)}>
      <span aria-hidden className="type-cover absolute inset-0 grid place-items-center p-[12cqw] text-center text-[16cqw]">{artist.name}</span>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalogue photo
        <img src={artAt(photo.src, size)} alt={artist.name} loading="lazy" onLoad={() => setReady(photo.src)}
          className={cn(picture, ready === photo.src ? "opacity-100" : "opacity-0")} />
      )}
    </div>
  );
}

export function ArtistTile({ artist }: { artist: Artist }) {
  const count = albums.filter((a) => a.artistId === artist.id).length;
  return (
    <Link href={`/artists/${artist.id}`} className="group block min-w-0 text-center">
      <ArtistImage artist={artist} />
      <p className="mt-4 line-clamp-2 font-semibold group-hover:text-primary">{artist.name}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{count === 1 ? "1 release" : `${count} releases`}</p>
    </Link>
  );
}
