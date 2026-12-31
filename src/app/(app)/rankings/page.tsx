import type { Metadata } from "next";
import { Suspense } from "react";
import { RankingsView } from "@/components/music/rankings-view";

export const metadata: Metadata = { title: "Rankings" };

export default function RankingsPage() {
  return <Suspense><RankingsView /></Suspense>;
}
