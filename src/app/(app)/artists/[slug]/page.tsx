import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtistView } from "@/components/music/artist-view";
import { artists } from "@/data/artists";

export const generateStaticParams = () => artists.map((a) => ({ slug: a.id }));

export async function generateMetadata({ params }: PageProps<"/artists/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const artist = artists.find((a) => a.id === slug);
  return { title: artist?.name ?? "Artist", description: artist?.bio };
}

export default async function ArtistPage({ params }: PageProps<"/artists/[slug]">) {
  const { slug } = await params;
  const artist = artists.find((a) => a.id === slug);
  if (!artist) notFound();
  return <ArtistView artist={artist} />;
}
