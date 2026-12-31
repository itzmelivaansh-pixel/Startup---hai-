"use client";

import { Comments } from "@/components/feed/comments";
import { TrendingDiscussions } from "@/components/feed/home-view";
import { PostCard } from "@/components/feed/post-card";
import { NotFoundView, Rail, Section } from "@/components/shared/section";
import { getPost, trendingPosts } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export function PostView({ id }: { id: string }) {
  const store = useStore();
  const post = getPost(store, id);
  if (!post) return <NotFoundView what="post" href="/" back="Go to your feed" />;
  const others = trendingPosts(store).filter((p) => p.id !== id);
  const related = others.filter((p) => post.communityId && p.communityId === post.communityId);
  return (
    <div className="with-rail">
      <div className="stack"><PostCard post={post} full /><Comments targetId={id} /></div>
      <Rail><Section small title="More to read"><TrendingDiscussions posts={[...related, ...others.filter((p) => !related.includes(p))]} count={5} /></Section></Rail>
    </div>
  );
}
