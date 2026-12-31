"use client";

import Link from "next/link";
import { useState } from "react";
import type { Post } from "@/types";
import { PostCard } from "@/components/feed/post-card";
import { postTypes } from "@/components/feed/post-meta";
import { AlbumArt } from "@/components/music/artwork";
import { AlbumLine } from "@/components/music/album-card";
import { Rating } from "@/components/music/rating";
import { UserLine } from "@/components/profile/user-line";
import { Avatar } from "@/components/shared/avatar";
import { Chip, Empty, Rail, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { commentCount, creditOf, followingFeed, forYouFeed, getAlbum, getCommunity, getReviews, getUser, recommendedUsers, trendingAlbums, trendingPosts } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";
import { plural } from "@/lib/utils";

const filters = [
  { id: "all", label: "Everything", match: () => true },
  { id: "review", label: "Reviews", match: (p: Post) => p.type === "review" },
  { id: "talk", label: "Discussions", match: (p: Post) => ["discussion", "question", "hot-take"].includes(p.type) },
  { id: "recommendation", label: "Recommendations", match: (p: Post) => p.type === "recommendation" },
  { id: "community", label: "From communities", match: (p: Post) => !!p.communityId },
];

export function HomeView() {
  const store = useStore();
  const [tab, setTab] = useState(store.settings.defaultFeed);
  const [filter, setFilter] = useState("all");
  const [limit, setLimit] = useState(12);
  const all = (tab === "for-you" ? forYouFeed(store) : followingFeed(store)).filter((i) => filters.find((f) => f.id === filter)!.match(i.post));
  // The review that opens the page is not repeated at the top of the feed.
  const leadId = tab === "for-you" && filter === "all" ? getReviews(store)[0]?.id : undefined;
  const people = recommendedUsers(store).slice(0, 3);

  return (
    <div className="with-rail">
      <div className="stack">
        <h1 className="sr-only">Home</h1>
        <LatestReviews />
        <section aria-label="Your feed">
          <div className="mb-8 flex items-center gap-4 max-md:hidden">
            <Avatar user={store.me} />
            <button type="button" onClick={() => openOverlay({ kind: "post" })} className="h-12 min-w-0 flex-1 truncate rounded-md bg-card px-4 text-left text-muted-foreground hover:bg-border hover:text-foreground">What have you been playing, {store.me.name.split(" ")[0]}?</button>
            <Button variant="secondary" size="lg" onClick={() => openOverlay({ kind: "post", type: "review" })}>Review an album</Button>
          </div>
          <Tabs value={tab} onValueChange={(v) => { setTab(v as typeof tab); setLimit(12); }}>
            <TabsList><TabsTrigger value="for-you">For you</TabsTrigger><TabsTrigger value="following">Following</TabsTrigger></TabsList>
          </Tabs>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter feed">
            {filters.map((f) => <Chip key={f.id} active={filter === f.id} onClick={() => { setFilter(f.id); setLimit(12); }}>{f.label}</Chip>)}
          </div>
          {all.filter((i) => i.post.id !== leadId).slice(0, limit).map(({ post, reason }) => <PostCard key={post.id} post={post} reason={reason} />)}
          {all.length > limit && <div className="pt-10 text-center"><Button variant="secondary" onClick={() => setLimit(limit + 12)}>Show more</Button></div>}
          {!all.length && (
            <div className="pt-6">
              <Empty title={tab === "following" ? "Your following feed is empty" : "Nothing here yet"} action={<Button asChild><Link href="/explore#people">Find people</Link></Button>}>
                {tab === "following" ? "Follow a few people and everything they post will show up here." : "Try another filter, or follow more people."}
              </Empty>
            </div>
          )}
        </section>
      </div>

      <Rail className="max-xl:hidden" aria-label="Trending">
        <Section small title="Trending discussions" href="/explore#discussions"><TrendingDiscussions count={4} /></Section>
        <Section small title="Trending albums" href="/explore"><div className="space-y-4">{trendingAlbums(store).slice(0, 4).map((a) => <AlbumLine key={a.id} album={a} />)}</div></Section>
        {people.length > 0 && <Section small title="People with your taste" href="/explore#people"><div className="space-y-4">{people.map((u) => <UserLine key={u.id} user={u} />)}</div></Section>}
      </Rail>
    </div>
  );
}

/** Opens the page the way a magazine does: one review given room, then the rest. */
function LatestReviews() {
  const store = useStore();
  const [lead, ...rest] = getReviews(store).slice(0, 5);
  if (!lead) return null;
  const album = getAlbum(lead.albumId)!;
  const author = getUser(store, lead.authorId);
  return (
    <section aria-label="Latest reviews">
      <article className="grid items-center gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
        <Link href={`/post/${lead.id}`} className="group" aria-label={`${author?.name}'s review of ${album.title}`}><AlbumArt album={album} eager size={1000} /></Link>
        <div className="min-w-0">
          <h2 className="heading-2 [overflow-wrap:anywhere]"><Link href={`/post/${lead.id}`} className="hover:text-primary">{album.title}</Link></h2>
          <p className="mt-2 text-muted-foreground">{creditOf(album)}, {album.year}</p>
          <Rating value={lead.rating ?? 0} className="mt-4" />
          <p className="mt-6 line-clamp-5 text-xl">{lead.body}</p>
          {author && <Link href={`/profile/${author.username}`} className="mt-6 inline-flex min-h-11 items-center gap-3 font-semibold hover:text-primary"><Avatar user={author} link={false} />Reviewed by {author.name}</Link>}
        </div>
      </article>
      <div className="no-scrollbar -mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:mt-16 md:grid md:grid-cols-4 md:gap-6 md:px-0">
        {rest.map((r) => {
          const a = getAlbum(r.albumId)!;
          const name = getUser(store, r.authorId)?.name;
          return (
            <Link key={r.id} href={`/post/${r.id}`} className="group w-40 shrink-0 snap-start scroll-ml-4 md:w-auto" aria-label={`${name}'s review of ${a.title}`}>
              <AlbumArt album={a} />
              <p className="mt-4 truncate font-semibold group-hover:text-primary">{a.title}</p>
              <p className="truncate text-sm text-muted-foreground">Reviewed by {name}</p>
              <Rating value={r.rating ?? 0} className="mt-2 text-sm" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function TrendingDiscussions({ count = 5, posts }: { count?: number; posts?: Post[] }) {
  const store = useStore();
  return (
    <ul className="space-y-6">
      {(posts ?? trendingPosts(store)).filter((p) => p.title).slice(0, count).map((p) => (
        <li key={p.id}>
          <Link href={`/post/${p.id}`} className="group block">
            <span className="block font-semibold group-hover:text-primary">{p.title}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{postTypes[p.type].label} in {getCommunity(store, p.communityId)?.name ?? "the open feed"}, {plural(commentCount(store, p.id), "comment")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
