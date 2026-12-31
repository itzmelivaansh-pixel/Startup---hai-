"use client";

import { Heart, ListPlus, MessageSquarePlus, PenLine } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Album, Post } from "@/types";
import { PostCard } from "@/components/feed/post-card";
import { AlbumRow } from "@/components/music/album-card";
import { AlbumArt } from "@/components/music/artwork";
import { Distribution, Rating, RatingInput } from "@/components/music/rating";
import { Avatar } from "@/components/shared/avatar";
import { Empty, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { commentCount, getArtist, getCollections, getDistribution, getMyReview, getPosts, getRating, getReviews, getUser, isAboutAlbum, isAboutArtist, likeCount, similarAlbums } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { openOverlay, toast } from "@/lib/ui-store";
import { useArtwork } from "@/lib/use-artwork";
import { cn, plural, timeAgo } from "@/lib/utils";

export function AlbumView({ album }: { album: Album }) {
  const store = useStore();
  const art = useArtwork("album", album.id);
  const [sort, setSort] = useState("popular");
  const artist = getArtist(album.artistId)!;
  const { average, count } = getRating(store, album);
  const mine = store.ratings[album.id] ?? 0;
  const myReview = getMyReview(store, album.id);
  const fav = store.me.favouriteIds.includes(album.id);
  const reviews = getReviews(store, album.id).sort((a, b) =>
    sort === "popular" ? likeCount(store, "post", b) - likeCount(store, "post", a)
      : sort === "high" ? (b.rating ?? 0) - (a.rating ?? 0)
        : sort === "low" ? (a.rating ?? 0) - (b.rating ?? 0) : b.createdAt.localeCompare(a.createdAt));
  const posts = getPosts(store).filter((p) => p.type !== "review");
  const direct = posts.filter((p) => isAboutAlbum(p, album.id));
  const discussions = [...direct, ...posts.filter((p) => !direct.includes(p) && isAboutArtist(p, artist.id))].slice(0, 4);
  const inCollections = getCollections(store).filter((c) => c.albumIds.includes(album.id)).length;

  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <div className="space-y-6 md:sticky md:top-24 md:self-start">
        <div>
          <AlbumArt album={album} eager className="max-md:mx-auto max-md:max-w-80" />
          {art && <p className="mt-2 text-sm text-muted-foreground max-md:text-center">Artwork from <a href={art.link} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">{art.source}</a></p>}
        </div>
      </div>

      <div className="min-w-0">
        <h1 className="type-wide text-4xl [overflow-wrap:anywhere] sm:text-5xl">{album.title}</h1>
        <p className="mt-2 text-xl">
          <Link href={`/artists/${artist.id}`} className="font-semibold hover:text-primary">{artist.name}</Link>
          {album.credit && <span className="block text-base text-muted-foreground">Music by {album.credit}</span>}
        </p>
        <p className="mt-1 text-muted-foreground">{album.kind}, {album.year}. {album.genres.join(", ")}. {album.language}.</p>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{album.about}</p>

        <div className="mt-7 grid gap-8 border-y py-6 sm:grid-cols-2">
          <div>
            <h2 className="font-semibold">Community rating</h2>
            <div className="mt-2 flex items-end gap-6">
              <div><p className="type-wide text-5xl tabular-nums">{average.toFixed(1)}</p><p className="mt-1 text-sm text-muted-foreground">{plural(count, "rating")}</p></div>
              <div className="max-w-44 flex-1"><Distribution shares={getDistribution(album)} /></div>
            </div>
          </div>
          <div>
            <h2 className="font-semibold">{mine ? "Your rating" : "Rate this album"}</h2>
            <RatingInput className="mt-3" label={`Rate ${album.title}`} value={mine} onChange={(n) => { actions.rate(album.id, n); toast(`Rated ${n} out of 5`); }} />
            {mine > 0 && !myReview && <Button variant="link" size="inline" className="mt-1 text-sm font-normal text-muted-foreground" onClick={() => { actions.rate(album.id, 0); toast("Rating removed"); }}>Remove rating</Button>}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => openOverlay({ kind: "review", albumId: album.id })}><PenLine />{myReview ? "Edit your review" : "Write a review"}</Button>
          <Button variant="outline" aria-pressed={fav} onClick={() => { actions.toggleFavourite(album.id); toast(fav ? "Removed from favourites" : "Added to favourites"); }}><Heart className={cn(fav && "fill-primary text-primary")} />{fav ? "Favourite" : "Add to favourites"}</Button>
          <Button variant="outline" onClick={() => openOverlay({ kind: "add-to-collection", albumId: album.id })}><ListPlus />Add to collection</Button>
          <Button variant="outline" onClick={() => openOverlay({ kind: "post", albumId: album.id })}><MessageSquarePlus />Start a discussion</Button>
        </div>
        {inCollections > 0 && <p className="mt-3 text-muted-foreground">In {plural(inCollections, "collection")}.</p>}

        <Section title={album.partial ? "Selected tracks" : "Tracklist"} className="mt-4">
          {album.tracks.length ? (
            <ol className={cn("gap-x-10", album.tracks.length > 8 && "sm:columns-2")}>
              {album.tracks.map((t, i) => (
                <li key={t} className="flex break-inside-avoid gap-4 border-b py-2.5">
                  {!album.partial && <span className="w-6 text-right text-muted-foreground tabular-nums">{i + 1}</span>}<span>{t}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-muted-foreground">The tracklist has not been added yet.</p>}
          {album.partial && <p className="mt-3 text-sm text-muted-foreground">This is not the full running order.</p>}
        </Section>

        <section className="py-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="type-head text-xl">{plural(reviews.length, "review")}</h2>
            {reviews.length > 1 && <Select aria-label="Sort reviews" className="h-9 w-auto text-sm" value={sort} onChange={(e) => setSort(e.target.value)}><option value="popular">Most liked</option><option value="new">Newest</option><option value="high">Highest rating</option><option value="low">Lowest rating</option></Select>}
          </div>
          {reviews.length ? reviews.map((r) => <ReviewItem key={r.id} post={r} />) : <div className="mt-4"><Empty title="No reviews yet" action={<Button onClick={() => openOverlay({ kind: "review", albumId: album.id })}>Write the first one</Button>} /></div>}
        </section>
      </div>

      <div className="md:col-span-2">
        {discussions.length > 0 && <Section title="Related discussions"><div className="max-w-4xl">{discussions.map((p) => <PostCard key={p.id} post={p} />)}</div></Section>}
        <Section title="Similar albums"><AlbumRow albums={similarAlbums(album).slice(0, 5)} /></Section>
      </div>
    </div>
  );
}

/** A review on its own album page: no need to repeat the artwork. */
function ReviewItem({ post }: { post: Post }) {
  const store = useStore();
  const author = getUser(store, post.authorId);
  const liked = !!store.likes[`post:${post.id}`];
  if (!author) return null;
  return (
    <article className="border-b py-5 last:border-0">
      <div className="flex items-center gap-3">
        <Avatar user={author} />
        <div className="flex-1 leading-snug"><Link href={`/profile/${author.username}`} className="font-semibold hover:text-primary">{author.name}</Link><p className="text-sm text-muted-foreground">{timeAgo(post.createdAt)}</p></div>
        <Rating value={post.rating ?? 0} />
      </div>
      <p className="mt-3 max-w-[68ch] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{post.body}</p>
      <div className="mt-2 flex items-center gap-5 text-muted-foreground">
        <button type="button" aria-pressed={liked} aria-label={liked ? "Unlike review" : "Like review"} onClick={() => actions.toggleLike("post", post.id)} className={cn("flex h-9 items-center gap-1.5 hover:text-foreground", liked && "text-primary")}><Heart className={cn("size-4.5", liked && "fill-current")} />{likeCount(store, "post", post)}</button>
        <Link href={`/post/${post.id}#comments`} className="hover:text-foreground">{plural(commentCount(store, post.id), "comment")}</Link>
      </div>
    </article>
  );
}
