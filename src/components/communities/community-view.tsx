"use client";

import { PenLine } from "@/components/ui/icons";
import { useState } from "react";
import type { Post } from "@/types";
import { CommunityCover, Members } from "@/components/communities/community-card";
import { TrendingDiscussions } from "@/components/feed/home-view";
import { PostCard } from "@/components/feed/post-card";
import { postTypes } from "@/components/feed/post-meta";
import { AlbumLine } from "@/components/music/album-card";
import { UserLine } from "@/components/profile/user-line";
import { JoinButton } from "@/components/shared/follow-button";
import { Chip, Empty, NotFoundView, Rail, Section } from "@/components/shared/section";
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
    <div className="stack">
      <div>
      <CommunityCover community={community} photos={3} className="md:aspect-[4/1]" />
      <header className="flex flex-wrap items-start justify-between gap-6 pt-8">
        <div className="min-w-0 max-md:w-full md:flex-1">
          <h1 className="heading-2 [overflow-wrap:anywhere]">{community.name}</h1>
          <p className="measure mt-4 text-xl text-muted-foreground">{community.description}</p>
          <p className="mt-3"><Members community={community} /></p>
        </div>
        <div className="flex gap-2"><JoinButton community={community} main /><Button variant={joined ? "default" : "secondary"} onClick={() => openOverlay({ kind: "post", communityId: slug })}><PenLine />Post here</Button></div>
      </header>
      </div>
      <div className="with-rail">
        <div className="min-w-0">
          <Tabs value={sort} onValueChange={setSort}>
            <TabsList><TabsTrigger value="hot">Trending</TabsTrigger><TabsTrigger value="new">New</TabsTrigger><TabsTrigger value="top">Most liked</TabsTrigger><TabsTrigger value="talked">Most discussed</TabsTrigger></TabsList>
          </Tabs>
          {types.length > 1 && <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter posts"><Chip active={!type} onClick={() => setType("")}>All</Chip>{types.map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{postTypes[t].label}</Chip>)}</div>}
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
          {!posts.length && <div className="pt-6"><Empty title="Nobody has posted here yet" action={<Button onClick={() => openOverlay({ kind: "post", communityId: slug })}>Write the first post</Button>} /></div>}
        </div>
        <Rail>
          {all.length > 1 && <Section small title="Trending here"><TrendingDiscussions posts={trendingPosts(store).filter(here)} count={4} /></Section>}
          {starters.length > 0 && <Section small title="Start with these"><div className="space-y-4">{starters.map((a) => <AlbumLine key={a.id} album={a} />)}</div></Section>}
          <Section small title="Moderators"><div className="space-y-4">{community.moderatorIds.map((id) => { const u = getUser(store, id); return u && <UserLine key={id} user={u} />; })}</div></Section>
          <Section small title="Rules"><ul className="space-y-3 text-sm text-muted-foreground">{community.rules.map((r) => <li key={r}>{r}</li>)}</ul></Section>
        </Rail>
      </div>
    </div>
  );
}
