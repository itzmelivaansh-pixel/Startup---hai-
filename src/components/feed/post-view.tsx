"use client";

import { Comments } from "@/components/feed/comments";
import { TrendingDiscussions } from "@/components/feed/home-view";
import { PostCard } from "@/components/feed/post-card";
import { NotFoundView, Section } from "@/components/shared/section";
import { getPost, trendingPosts } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export function PostView({ id }: { id: string }) {
  const store = useStore();
  const post = getPost(store, id);
  if (!post) return <NotFoundView what="post" href="/" back="Go to your feed" />;
  const others = trendingPosts(store).filter((p) => p.id !== id);
  const related = others.filter((p) => post.communityId && p.communityId === post.communityId);
  return (
    <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0"><PostCard post={post} full /><Comments targetId={id} /></div>
      <aside><Section title="More to read" className="pt-0"><TrendingDiscussions posts={[...related, ...others.filter((p) => !related.includes(p))]} count={5} /></Section></aside>
    </div>
  );
}
