import type { Metadata } from "next";
import { PostView } from "@/components/feed/post-view";

export const metadata: Metadata = { title: "Post" };

export default async function PostPage({ params }: PageProps<"/post/[id]">) {
  return <PostView id={(await params).id} />;
}
