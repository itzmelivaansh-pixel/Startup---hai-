import type { Metadata } from "next";
import { CollectionView } from "@/components/collections/collection-view";
import { collections } from "@/data/collections";

export async function generateMetadata({ params }: PageProps<"/collections/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: collections.find((c) => c.id === id)?.title ?? "Collection" };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[id]">) {
  return <CollectionView id={(await params).id} />;
}
