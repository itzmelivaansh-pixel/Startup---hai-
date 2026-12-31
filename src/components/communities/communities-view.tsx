"use client";

import { Plus } from "@/components/ui/icons";
import { useState } from "react";
import { CommunityGrid } from "@/components/communities/community-card";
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
  return (
    <div className="stack">
      <div>
      <PageHeader title="Communities" intro="Pick a room. Every one of them has an opinion." action={<Button onClick={() => openOverlay({ kind: "community" })}><Plus />Create a community</Button>} />
      <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, language or genre" aria-label="Filter communities" className="mt-10 max-w-md" />
      </div>
      {joined.length > 0 && <Section title="Joined"><CommunityGrid communities={joined} /></Section>}
      {rest.length > 0 && <Section title={joined.length ? "More to join" : "All communities"}><CommunityGrid communities={rest} /></Section>}
      {!match.length && <Empty title={`No community matches “${q}”`} action={<Button onClick={() => openOverlay({ kind: "community" })}>Create it</Button>} />}
    </div>
  );
}
