"use client";

import { ChevronDown, ChevronUp, Heart, Lock, Pencil, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CollectionCover } from "@/components/collections/collection-card";
import { Comments } from "@/components/feed/comments";
import { AlbumLine } from "@/components/music/album-card";
import { Rating } from "@/components/music/rating";
import { Empty, NotFoundView } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { getCollection, getRating, getUser, likeCount, pickAlbums } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { openOverlay, toast } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

export function CollectionView({ id }: { id: string }) {
  const store = useStore();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const collection = getCollection(store, id);
  if (!collection) return <NotFoundView what="collection" href="/collections" back="See all collections" />;
  const owner = getUser(store, collection.ownerId)!;
  const mine = collection.ownerId === "me";
  const liked = !!store.likes[`collection:${id}`];
  const list = pickAlbums(collection.albumIds);
  const move = (from: number, to: number) => {
    const ids = [...collection.albumIds];
    ids.splice(to, 0, ...ids.splice(from, 1));
    actions.updateCollection(collection, { albumIds: ids });
  };
  return (
    <div className="mx-auto max-w-4xl">
      <header className="grid grid-cols-1 items-end gap-6 pb-8 sm:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <CollectionCover collection={collection} />
        <div>
          <h1 className="type-wide text-3xl sm:text-4xl">{collection.title}</h1>
          <p className="mt-2 text-muted-foreground">By <Link href={`/profile/${owner.username}`} className="font-semibold text-foreground hover:text-primary">{owner.name}</Link>, {list.length === 1 ? "1 album" : `${list.length} albums`}{collection.visibility === "private" && <span className="ml-3 inline-flex items-center gap-1"><Lock className="size-4" />Only you can see this</span>}</p>
          {collection.description && <p className="mt-3 text-lg">{collection.description}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" aria-pressed={liked} aria-label={liked ? "Unlike collection" : "Like collection"} onClick={() => actions.toggleLike("collection", id)}><Heart className={cn(liked && "fill-primary text-primary")} />{likeCount(store, "collection", collection)}</Button>
            {mine && <Button variant="outline" onClick={() => openOverlay({ kind: "collection", editId: id })}><Pencil />Edit</Button>}
            {mine && (confirming ? (
              <><Button variant="destructive" onClick={() => { actions.deleteCollection(id); toast("Collection deleted"); router.push("/collections"); }}>Delete for good</Button><Button variant="ghost" onClick={() => setConfirming(false)}>Keep it</Button></>
            ) : <Button variant="ghost" onClick={() => setConfirming(true)}><Trash2 />Delete</Button>)}
          </div>
        </div>
      </header>
      {list.length ? (
        <ol className="border-t">
          {list.map((a, i) => (
            <li key={a.id} className="flex items-center gap-3 border-b py-3 sm:gap-5">
              <span className="type-wide w-8 shrink-0 text-right text-2xl tabular-nums sm:w-10">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <AlbumLine album={a}>
                  <Rating value={getRating(store, a).average} className={mine ? "max-sm:hidden" : ""} />
                  {mine && (
                    <span className="flex shrink-0">
                      <Button size="icon" variant="ghost" className="size-9" disabled={i === 0} aria-label={`Move ${a.title} up`} onClick={() => move(i, i - 1)}><ChevronUp /></Button>
                      <Button size="icon" variant="ghost" className="size-9" disabled={i === list.length - 1} aria-label={`Move ${a.title} down`} onClick={() => move(i, i + 1)}><ChevronDown /></Button>
                      <Button size="icon" variant="ghost" className="size-9" aria-label={`Remove ${a.title}`} onClick={() => { actions.updateCollection(collection, { albumIds: collection.albumIds.filter((x) => x !== a.id) }); toast(`Removed ${a.title}`); }}><X /></Button>
                    </span>
                  )}
                </AlbumLine>
              </div>
            </li>
          ))}
        </ol>
      ) : <Empty title="No albums in here yet" action={mine && <Button onClick={() => openOverlay({ kind: "collection", editId: id })}>Add albums</Button>} />}
      <Comments targetId={id} />
    </div>
  );
}
