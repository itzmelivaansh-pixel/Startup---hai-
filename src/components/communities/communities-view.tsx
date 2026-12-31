"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { CommunityCard } from "@/components/communities/community-card";
import { Empty, PageHeader, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCommunities, memberCount } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";

export function CommunitiesView() {
  const store = useStore();
  const [q, setQ] = useState("");
  const match = getCommunities(store).filter((c) => `${c.name} ${c.script} ${c.description} ${c.genres.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()));
  const joined = match.filter((c) => store.joined.includes(c.id));
  const rest = match.filter((c) => !store.joined.includes(c.id)).sort((a, b) => memberCount(store, b) - memberCount(store, a));
  const grid = (list: typeof match) => <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CommunityCard key={c.id} community={c} />)}</div>;
  return (
    <>
      <PageHeader title="Communities" intro="Pick a room. Every one of them has an opinion." action={<Button onClick={() => openOverlay({ kind: "community" })}><Plus />Create a community</Button>} />
      <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, language or genre" aria-label="Filter communities" className="max-w-md" />
      {joined.length > 0 && <Section title="Joined">{grid(joined)}</Section>}
      {rest.length > 0 && <Section title={joined.length ? "More to join" : "All communities"}>{grid(rest)}</Section>}
      {!match.length && <div className="pt-6"><Empty title={`No community matches “${q}”`} action={<Button onClick={() => openOverlay({ kind: "community" })}>Create it</Button>} /></div>}
    </>
  );
}
