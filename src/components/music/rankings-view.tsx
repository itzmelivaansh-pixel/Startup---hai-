"use client";

import { ArrowBigDown, ArrowBigUp } from "lucide-react";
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
    <>
      <PageHeader title="Rankings" intro="Ordered by the people here. Vote, and the order moves." />
      <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Choose a ranking">
        {albumRankings.map((l) => <Chip key={l.id} active={!isArtists && list.id === l.id} onClick={() => go(l.id)}>{l.title}</Chip>)}
        <Chip active={isArtists} onClick={() => go(ARTISTS)}>Most discussed artists</Chip>
      </div>
      {isArtists ? <ArtistRanking /> : (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="type-head text-2xl">{list.title}</h2><p className="text-muted-foreground">{list.description}</p></div>
            <div className="flex gap-2" role="group" aria-label="Order by"><Chip active={by === "votes"} onClick={() => setBy("votes")}>By votes</Chip><Chip active={by === "rating"} onClick={() => setBy("rating")}>By rating</Chip></div>
          </div>
          <AlbumRanking listId={list.id} by={by} />
        </section>
      )}
    </>
  );
}

function AlbumRanking({ listId, by }: { listId: string; by: "votes" | "rating" }) {
  const store = useStore();
  const rows = rankAlbums(store, albumRankings.find((l) => l.id === listId)!, by);
  return (
    <ol className="border-t">
      {rows.map(({ album, key, votes, rating }, i) => {
        const mine = store.votes[key];
        const arrow = "grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground aria-pressed:text-primary [&_svg]:size-6 aria-pressed:[&_svg]:fill-current";
        return (
          <li key={album.id} className="flex items-center gap-3 border-b py-3 sm:gap-6">
            <span className={cn("type-wide w-9 shrink-0 text-right tabular-nums sm:w-14", i < 3 ? "text-3xl sm:text-5xl" : "text-xl text-muted-foreground sm:text-3xl")}>{i + 1}</span>
            <Link href={`/albums/${album.id}`} className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
              <AlbumArt album={album} className={cn("shrink-0", i < 3 ? "size-18 sm:size-28" : "size-14 sm:size-16")} />
              <span className="min-w-0"><span className={cn("line-clamp-2 leading-tight font-semibold group-hover:text-primary", i < 3 && "sm:text-xl")}>{album.title}</span><span className="block truncate text-muted-foreground">{creditOf(album)}, {album.year}</span><Rating value={rating} className="mt-0.5 text-sm" /></span>
            </Link>
            <span className="flex shrink-0 flex-col items-center sm:flex-row sm:gap-1">
              <button type="button" aria-pressed={mine === 1} aria-label={`Vote ${album.title} up`} onClick={() => actions.vote(key, 1)} className={arrow}><ArrowBigUp /></button>
              <span className="min-w-9 text-center font-semibold tabular-nums">{votes}</span>
              <button type="button" aria-pressed={mine === -1} aria-label={`Vote ${album.title} down`} onClick={() => actions.vote(key, -1)} className={arrow}><ArrowBigDown /></button>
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
      <h2 className="type-head text-2xl">Most discussed artists</h2>
      <p className="mb-5 text-muted-foreground">Counted from posts, reviews and comments. Start a thread to move someone up.</p>
      <ol className="border-t">
        {rows.map(({ artist, posts, comments }, i) => (
          <li key={artist.id} className="border-b py-3">
            <Link href={`/artists/${artist.id}`} className="group flex items-center gap-4 sm:gap-6">
              <span className={cn("type-wide w-9 shrink-0 text-right tabular-nums sm:w-14", i < 3 ? "text-3xl sm:text-5xl" : "text-xl text-muted-foreground sm:text-3xl")}>{i + 1}</span>
              <ArtistImage artist={artist} className="size-16 shrink-0" />
              <span className="min-w-0"><span className="block truncate text-lg font-semibold group-hover:text-primary">{artist.name}</span><span className="text-muted-foreground">{posts} {posts === 1 ? "post" : "posts"}, {comments} {comments === 1 ? "comment" : "comments"}</span></span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
