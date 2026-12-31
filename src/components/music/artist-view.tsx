"use client";

import { Heart, MessageSquarePlus } from "lucide-react";
import type { Artist } from "@/types";
import { CommunityLine } from "@/components/communities/community-card";
import { PostCard } from "@/components/feed/post-card";
import { AlbumGrid, AlbumRow } from "@/components/music/album-card";
import { ArtistImage, ArtistTile } from "@/components/music/artwork";
import { UserLine } from "@/components/profile/user-line";
import { Empty, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { albums, allUsers, getArtist, getCommunity, getPosts, getRating, isAboutArtist } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { openOverlay, toast } from "@/lib/ui-store";
import { useArtwork } from "@/lib/use-artwork";
import { cn } from "@/lib/utils";

export function ArtistView({ artist }: { artist: Artist }) {
  const store = useStore();
  const photo = useArtwork("artist", artist.id);
  const discography = albums.filter((a) => a.artistId === artist.id).sort((a, b) => b.year - a.year);
  const popular = [...discography].sort((a, b) => getRating(store, b).count - getRating(store, a).count);
  const about = getPosts(store).filter((p) => isAboutArtist(p, artist.id));
  const reviews = about.filter((p) => p.type === "review");
  const discussions = about.filter((p) => p.type !== "review");
  const related = artist.relatedIds.map((id) => getArtist(id)).filter((a): a is Artist => !!a);
  const community = getCommunity(store, artist.communityId);
  const fans = allUsers().filter((u) => u.artistIds.includes(artist.id));
  const fav = store.me.artistIds.includes(artist.id);

  return (
    <>
      <header className="flex flex-col gap-8 pb-8 md:flex-row md:items-center">
        <div className="shrink-0"><ArtistImage artist={artist} className="size-44 md:size-64" />{photo && <p className="mt-2 text-sm text-muted-foreground md:text-center">Photo from <a href={photo.link} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">{photo.source}</a></p>}</div>
        <div>
          <h1 className="type-wide text-4xl sm:text-6xl">{artist.name}</h1>
          <p className="mt-2 text-muted-foreground">{artist.genres.join(", ")}. {artist.origin}.</p>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{artist.bio}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant={fav ? "outline" : "default"} aria-pressed={fav} onClick={() => { actions.toggleFavouriteArtist(artist.id); toast(fav ? `${artist.name} removed from your favourites` : `${artist.name} added to your favourites`); }}><Heart className={cn(fav && "fill-primary text-primary")} />{fav ? "Favourite artist" : "Add to favourites"}</Button>
            <Button variant="outline" onClick={() => openOverlay({ kind: "post", artistId: artist.id })}><MessageSquarePlus />Start a discussion</Button>
          </div>
        </div>
      </header>
      {popular.length > 2 && <Section title="Popular albums"><AlbumRow albums={popular.slice(0, 5)} /></Section>}
      <Section title="Discography"><AlbumGrid albums={discography} /></Section>
      <div className="grid grid-cols-1 gap-x-12 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <Section title="Discussions">{discussions.length ? discussions.slice(0, 5).map((p) => <PostCard key={p.id} post={p} />) : <Empty title={`Nobody has started a thread on ${artist.name}`} action={<Button onClick={() => openOverlay({ kind: "post", artistId: artist.id })}>Start one</Button>} />}</Section>
          {reviews.length > 0 && <Section title="Reviews">{reviews.slice(0, 5).map((p) => <PostCard key={p.id} post={p} />)}</Section>}
        </div>
        <aside>
          {community && <Section title="Where fans talk"><CommunityLine community={community} /></Section>}
          {fans.length > 0 && <Section title="Fans on SIDE A"><div className="space-y-4">{fans.map((u) => <UserLine key={u.id} user={u} />)}</div></Section>}
          <Section title="Related artists"><div className="grid grid-cols-3 gap-4">{related.map((a) => <ArtistTile key={a.id} artist={a} />)}</div></Section>
        </aside>
      </div>
    </>
  );
}
