import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlbumView } from "@/components/music/album-view";
import { albums } from "@/data/albums";

export const generateStaticParams = () => albums.map((a) => ({ slug: a.id }));

export async function generateMetadata({ params }: PageProps<"/albums/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const album = albums.find((a) => a.id === slug);
  return { title: album?.title ?? "Album", description: album?.about };
}

export default async function AlbumPage({ params }: PageProps<"/albums/[slug]">) {
  const { slug } = await params;
  const album = albums.find((a) => a.id === slug);
  if (!album) notFound();
  return <AlbumView key={album.id} album={album} />;
}
