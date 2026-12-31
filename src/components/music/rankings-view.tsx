"use client";

import { ArrowBigDown, ArrowBigUp } from "@/components/ui/icons";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlbumArt, ArtistImage } from "@/components/music/artwork";
import { Rating } from "@/components/music/rating";
import { Chip, PageHeader } from "@/components/shared/section";
import { albumRankings, creditOf, mostDiscussedArtists, rankAlbums } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const ARTISTS = "artists";

export function RankingsView() {
  const params = useSearchParams();
  const router = useRouter();
  const [by, setBy] = useState<"votes" | "rating">("votes");
  const id = params.get("list") ?? albumRankings[0].id;
  const list = albumRankings.find((l) => l.id === id) ?? albumRankings[0];
  const isArtists = id === ARTISTS;
  const go = (next: string) => router.replace(`/rankings?list=${next}`, { scroll: false });
  return (
    <div className="stack">
      <PageHeader title="Rankings" intro="Ordered by the people here. Vote, and the order moves." />
      <div>
      <div className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Choose a ranking">
        {albumRankings.map((l) => <Chip key={l.id} active={!isArtists && list.id === l.id} onClick={() => go(l.id)}>{l.title}</Chip>)}
        <Chip active={isArtists} onClick={() => go(ARTISTS)}>Most discussed artists</Chip>
      </div>
      {isArtists ? <ArtistRanking /> : (
        <section>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="heading-3">{list.title}</h2><p className="mt-2 text-muted-foreground">{list.description}</p></div>
            <div className="flex gap-2" role="group" aria-label="Order by"><Chip active={by === "votes"} onClick={() => setBy("votes")}>By votes</Chip><Chip active={by === "rating"} onClick={() => setBy("rating")}>By rating</Chip></div>
          </div>
          <AlbumRanking listId={list.id} by={by} />
        </section>
      )}
      </div>
    </div>
  );
}

function AlbumRanking({ listId, by }: { listId: string; by: "votes" | "rating" }) {
  const store = useStore();
  const rows = rankAlbums(store, albumRankings.find((l) => l.id === listId)!, by);
  return (
    <ol className="space-y-6 sm:space-y-8">
      {rows.map(({ album, key, votes, rating }, i) => {
        const mine = store.votes[key];
        const arrow = "grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-card hover:text-foreground aria-pressed:text-primary [&_svg]:size-6";
        return (
          <li key={album.id} className="flex items-center gap-3 sm:gap-6">
            <span className={cn("type-wide w-10 shrink-0 tabular-nums sm:w-20", i < 3 ? "text-3xl sm:text-6xl" : "text-xl text-muted-foreground sm:text-3xl")}>{i + 1}</span>
            <Link href={`/albums/${album.id}`} className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
              <AlbumArt album={album} className={cn("shrink-0", i < 3 ? "size-20 sm:size-32" : "size-14 sm:size-20")} />
              <span className="min-w-0"><span className={cn("type-head line-clamp-2 group-hover:text-primary", i < 3 && "sm:text-2xl")}>{album.title}</span><span className="block truncate text-sm text-muted-foreground">{creditOf(album)}, {album.year}</span><Rating value={rating} className="mt-1 text-sm" /></span>
            </Link>
            <span className="flex shrink-0 flex-col items-center sm:flex-row sm:gap-1">
              <button type="button" aria-pressed={mine === 1} aria-label={`Vote ${album.title} up`} onClick={() => actions.vote(key, 1)} className={arrow}><ArrowBigUp weight={mine === 1 ? "fill" : "regular"} /></button>
              <span className="min-w-11 text-center font-semibold tabular-nums">{votes}</span>
              <button type="button" aria-pressed={mine === -1} aria-label={`Vote ${album.title} down`} onClick={() => actions.vote(key, -1)} className={arrow}><ArrowBigDown weight={mine === -1 ? "fill" : "regular"} /></button>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ArtistRanking() {
  const rows = mostDiscussedArtists(useStore()).slice(0, 15);
  return (
    <section>
      <h2 className="heading-3">Most discussed artists</h2>
      <p className="mt-2 mb-10 text-muted-foreground">Counted from posts, reviews and comments. Start a thread to move someone up.</p>
      <ol className="space-y-6 sm:space-y-8">
        {rows.map(({ artist, posts, comments }, i) => (
          <li key={artist.id}>
            <Link href={`/artists/${artist.id}`} className="group flex items-center gap-3 sm:gap-6">
              <span className={cn("type-wide w-10 shrink-0 tabular-nums sm:w-20", i < 3 ? "text-3xl sm:text-6xl" : "text-xl text-muted-foreground sm:text-3xl")}>{i + 1}</span>
              <ArtistImage artist={artist} className={cn("shrink-0", i < 3 ? "size-20 sm:size-32" : "size-14 sm:size-20")} />
              <span className="min-w-0"><span className="heading-5 block truncate group-hover:text-primary">{artist.name}</span><span className="text-sm text-muted-foreground">{posts} {posts === 1 ? "post" : "posts"}, {comments} {comments === 1 ? "comment" : "comments"}</span></span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
