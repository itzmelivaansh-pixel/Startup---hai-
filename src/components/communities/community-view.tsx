"use client";

import { PenLine } from "lucide-react";
import { useState } from "react";
import type { Post } from "@/types";
import { CommunityCover, Members } from "@/components/communities/community-card";
import { TrendingDiscussions } from "@/components/feed/home-view";
import { PostCard } from "@/components/feed/post-card";
import { postTypes } from "@/components/feed/post-meta";
import { AlbumLine } from "@/components/music/album-card";
import { UserLine } from "@/components/profile/user-line";
import { JoinButton } from "@/components/shared/follow-button";
import { Chip, Empty, NotFoundView, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { albums, commentCount, getCommunity, getPosts, getUser, likeCount, trendingPosts } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";

export function CommunityView({ slug }: { slug: string }) {
  const store = useStore();
  const [sort, setSort] = useState("hot");
  const [type, setType] = useState("");
  const community = getCommunity(store, slug);
  if (!community) return <NotFoundView what="community" href="/communities" back="See all communities" />;

  const here = (p: Post) => p.communityId === slug;
  const source = sort === "hot" ? trendingPosts(store) : getPosts(store);
  const all = source.filter(here);
  const posts = all.filter((p) => !type || p.type === type);
  if (sort === "top") posts.sort((a, b) => likeCount(store, "post", b) - likeCount(store, "post", a));
  if (sort === "talked") posts.sort((a, b) => commentCount(store, b.id) - commentCount(store, a.id));
  const types = [...new Set(all.map((p) => p.type))];
  const starters = albums.filter((a) => a.genres.some((g) => community.genres.includes(g))).sort((a, b) => b.seedRating - a.seedRating).slice(0, 4);
  const joined = store.joined.includes(slug);

  return (
    <>
      <CommunityCover community={community} className="aspect-[2.2/1] sm:aspect-[5/1]" />
      <header className="flex flex-wrap items-start justify-between gap-4 py-6">
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="type-wide text-3xl sm:text-4xl">{community.name}</h1>
          <p className="mt-2 max-w-[62ch] text-lg text-muted-foreground">{community.description}</p>
          <p className="mt-1"><Members community={community} /></p>
        </div>
        <div className="flex gap-2"><JoinButton community={community} size="default" /><Button variant={joined ? "default" : "outline"} onClick={() => openOverlay({ kind: "post", communityId: slug })}><PenLine />Post here</Button></div>
      </header>
      <div className="grid grid-cols-1 gap-x-12 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <Tabs value={sort} onValueChange={setSort}>
            <TabsList><TabsTrigger value="hot">Trending</TabsTrigger><TabsTrigger value="new">New</TabsTrigger><TabsTrigger value="top">Most liked</TabsTrigger><TabsTrigger value="talked">Most discussed</TabsTrigger></TabsList>
          </Tabs>
          {types.length > 1 && <div className="flex flex-wrap gap-2 pt-4" role="group" aria-label="Filter posts"><Chip active={!type} onClick={() => setType("")}>All</Chip>{types.map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{postTypes[t].label}</Chip>)}</div>}
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
          {!posts.length && <div className="pt-6"><Empty title="Nobody has posted here yet" action={<Button onClick={() => openOverlay({ kind: "post", communityId: slug })}>Write the first post</Button>} /></div>}
        </div>
        <aside>
          {all.length > 1 && <Section title="Trending here"><TrendingDiscussions posts={trendingPosts(store).filter(here)} count={4} /></Section>}
          {starters.length > 0 && <Section title="Start with these"><div className="space-y-3">{starters.map((a) => <AlbumLine key={a.id} album={a} />)}</div></Section>}
          <Section title="Moderators"><div className="space-y-4">{community.moderatorIds.map((id) => { const u = getUser(store, id); return u && <UserLine key={id} user={u} />; })}</div></Section>
          <Section title="Rules"><ul className="list-disc space-y-2 pl-5 text-muted-foreground">{community.rules.map((r) => <li key={r}>{r}</li>)}</ul></Section>
        </aside>
      </div>
    </>
  );
}
