"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import type { Collection } from "@/types";
import { AlbumArt } from "@/components/music/artwork";
import { getUser, pickAlbums } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CollectionCover({ collection, className }: { collection: Collection; className?: string }) {
  if (collection.cover) {
    // eslint-disable-next-line @next/next/no-img-element -- member's data URL
    return <img src={collection.cover} alt="" className={cn("aspect-[3/2] w-full rounded-sm object-cover", className)} />;
  }
  const list = pickAlbums(collection.albumIds).slice(0, 3);
  if (!list.length) return <div className={cn("grid aspect-[3/2] w-full place-items-center rounded-sm border border-dashed border-input text-muted-foreground", className)}>No albums yet</div>;
  if (list.length < 3) return <div className={cn("grid aspect-[3/2] w-full place-items-center overflow-hidden rounded-sm bg-card", className)}><AlbumArt album={list[0]} className="h-full w-auto" /></div>;
  return (
    <div className={cn("grid aspect-[3/2] w-full grid-cols-3 grid-rows-2 gap-0.5 overflow-hidden rounded-sm", className)}>
      {list.map((a, i) => <AlbumArt key={a.id} album={a} className={cn("rounded-none", i === 0 && "col-span-2 row-span-2")} />)}
    </div>
  );
}

export function CollectionCard({ collection }: { collection: Collection }) {
  const owner = getUser(useStore(), collection.ownerId);
  return (
    <Link href={`/collections/${collection.id}`} className="group block min-w-0">
      <CollectionCover collection={collection} />
      <p className="mt-3 flex items-center gap-1.5 text-lg leading-snug font-semibold group-hover:text-primary">{collection.title}{collection.visibility === "private" && <Lock aria-label="Private" className="size-4 shrink-0 text-muted-foreground" />}</p>
      <p className="text-sm text-muted-foreground">{collection.albumIds.length === 1 ? "1 album" : `${collection.albumIds.length} albums`} by {owner?.name}</p>
    </Link>
  );
}
export const CollectionGrid = ({ collections }: { collections: Collection[] }) => (
  <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{collections.map((c) => <CollectionCard key={c.id} collection={c} />)}</div>
);
