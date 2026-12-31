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
import { Chip, Empty, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { commentCount, followingFeed, forYouFeed, getAlbum, getCommunity, getReviews, getUser, recommendedUsers, trendingAlbums, trendingPosts } from "@/lib/selectors";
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
  const people = recommendedUsers(store).slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <h1 className="sr-only">Home</h1>
        <div className="flex items-center gap-3 pb-5 max-md:hidden">
          <Avatar user={store.me} />
          <button type="button" onClick={() => openOverlay({ kind: "post" })} className="h-12 flex-1 rounded-md border border-input px-4 text-left text-lg text-muted-foreground hover:border-muted-foreground">What have you been playing, {store.me.name.split(" ")[0]}?</button>
          <Button variant="outline" size="lg" onClick={() => openOverlay({ kind: "post", type: "review" })}>Review an album</Button>
        </div>
        <LatestReviews />
        <Tabs value={tab} onValueChange={(v) => { setTab(v as typeof tab); setLimit(12); }}>
          <TabsList><TabsTrigger value="for-you">For you</TabsTrigger><TabsTrigger value="following">Following</TabsTrigger></TabsList>
        </Tabs>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter feed">
          {filters.map((f) => <Chip key={f.id} active={filter === f.id} onClick={() => { setFilter(f.id); setLimit(12); }}>{f.label}</Chip>)}
        </div>
        {all.slice(0, limit).map(({ post, reason }) => <PostCard key={post.id} post={post} reason={reason} />)}
        {all.length > limit && <div className="py-6 text-center"><Button variant="outline" onClick={() => setLimit(limit + 12)}>Show more</Button></div>}
        {!all.length && (
          <div className="py-6">
            <Empty title={tab === "following" ? "Your following feed is empty" : "Nothing here yet"} action={<Button asChild><Link href="/explore#people">Find people</Link></Button>}>
              {tab === "following" ? "Follow a few people and everything they post will show up here." : "Try another filter, or follow more people."}
            </Empty>
          </div>
        )}
      </div>

      <aside className="hidden xl:block" aria-label="Trending">
        <Section title="Trending discussions" href="/explore#discussions" className="pt-0"><TrendingDiscussions /></Section>
        <Section title="Trending albums" href="/explore"><div className="space-y-3">{trendingAlbums(store).slice(0, 5).map((a) => <AlbumLine key={a.id} album={a} />)}</div></Section>
        {people.length > 0 && <Section title="People with your taste" href="/explore#people"><div className="space-y-4">{people.map((u) => <UserLine key={u.id} user={u} />)}</div></Section>}
      </aside>
    </div>
  );
}

function LatestReviews() {
  const store = useStore();
  return (
    <Section title="Latest reviews" className="pt-0">
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:px-0">
        {getReviews(store).slice(0, 5).map((r) => {
          const album = getAlbum(r.albumId)!;
          return (
            <Link key={r.id} href={`/post/${r.id}`} className="group w-32 shrink-0 snap-start scroll-ml-4 md:w-auto" aria-label={`${getUser(store, r.authorId)?.name}'s review of ${album.title}`}>
              <AlbumArt album={album} eager />
              <div className="mt-2 flex items-center justify-between gap-2"><Rating value={r.rating ?? 0} className="text-sm" /></div>
              <p className="truncate text-sm text-muted-foreground group-hover:text-primary">{getUser(store, r.authorId)?.name}</p>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

export function TrendingDiscussions({ count = 5, posts }: { count?: number; posts?: Post[] }) {
  const store = useStore();
  return (
    <ul className="space-y-4">
      {(posts ?? trendingPosts(store)).filter((p) => p.title).slice(0, count).map((p) => (
        <li key={p.id}>
          <Link href={`/post/${p.id}`} className="block leading-snug font-semibold hover:text-primary">{p.title}</Link>
          <p className="mt-0.5 text-sm text-muted-foreground">{postTypes[p.type].label} in {getCommunity(store, p.communityId)?.name ?? "the open feed"}, {plural(commentCount(store, p.id), "comment")}</p>
        </li>
      ))}
    </ul>
  );
}
