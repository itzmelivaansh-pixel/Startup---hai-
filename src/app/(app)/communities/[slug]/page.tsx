import type { Metadata } from "next";
import { CommunityView } from "@/components/communities/community-view";
import { communities } from "@/data/communities";

export async function generateMetadata({ params }: PageProps<"/communities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: communities.find((c) => c.id === slug)?.name ?? "Community" };
}

/** Members can create communities, so unknown slugs are resolved in the browser. */
export default async function CommunityPage({ params }: PageProps<"/communities/[slug]">) {
  return <CommunityView slug={(await params).slug} />;
}
