"use client";

import Link from "next/link";
import { useState } from "react";
import type { Album, Artist } from "@/types";
import { albums, creditOf } from "@/lib/selectors";
import { useArtwork } from "@/lib/use-artwork";
import { cn, hash } from "@/lib/utils";

const tones = ["#7a2338", "#1f5c55", "#8a4b12", "#2c4577", "#5a3a7a", "#46592b", "#6b3a28", "#3f434d"];
export const toneOf = (id: string) => tones[hash(id) % tones.length];

/** Shows official artwork when found. Until then, a plain labelled tile, never an imitation cover. */
export function AlbumArt({ album, className, eager }: { album: Album; className?: string; eager?: boolean }) {
  const art = useArtwork("album", album.id);
  const [ready, setReady] = useState("");
  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-sm [container-type:size]", className)} style={{ background: toneOf(album.id) }}>
      <div aria-hidden className="absolute inset-0 flex flex-col justify-between p-[8cqw] text-white">
        <span className="type-narrow line-clamp-4 text-[clamp(8px,17cqw,72px)] [overflow-wrap:anywhere]">{album.title}</span>
        <span className="truncate text-[clamp(0px,8cqw,26px)] leading-tight text-white/75">{creditOf(album)}</span>
      </div>
      {art && (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalogue artwork, already sized by the provider
        <img src={art.src} alt={`${album.title} cover`} loading={eager ? "eager" : "lazy"} onLoad={() => setReady(art.src)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", ready === art.src ? "opacity-100" : "opacity-0")} />
      )}
    </div>
  );
}

export function ArtistImage({ artist, className }: { artist: Artist; className?: string }) {
  const photo = useArtwork("artist", artist.id);
  const [ready, setReady] = useState("");
  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-full [container-type:size]", className)} style={{ background: toneOf(artist.id) }}>
      <span aria-hidden className="type-narrow absolute inset-0 grid place-items-center p-[12cqw] text-center text-[clamp(9px,18cqw,56px)] text-white">{artist.name}</span>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalogue photo
        <img src={photo.src} alt={artist.name} loading="lazy" onLoad={() => setReady(photo.src)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", ready === photo.src ? "opacity-100" : "opacity-0")} />
      )}
    </div>
  );
}

export function ArtistTile({ artist }: { artist: Artist }) {
  const count = albums.filter((a) => a.artistId === artist.id).length;
  return (
    <Link href={`/artists/${artist.id}`} className="group block text-center">
      <ArtistImage artist={artist} />
      <p className="mt-3 truncate font-semibold group-hover:text-primary">{artist.name}</p>
      <p className="truncate text-sm text-muted-foreground">{count === 1 ? "1 release" : `${count} releases`}</p>
    </Link>
  );
}
