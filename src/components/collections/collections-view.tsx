"use client";

import { Plus } from "@/components/ui/icons";
import { useState } from "react";
import { CollectionGrid } from "@/components/collections/collection-card";
import { Chip, Empty, PageHeader, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { getCollections, likeCount } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";

export function CollectionsView() {
  const store = useStore();
  const [sort, setSort] = useState("liked");
  const all = getCollections(store);
  const mine = all.filter((c) => c.ownerId === "me");
  const others = all.filter((c) => c.ownerId !== "me").sort((a, b) =>
    sort === "liked" ? likeCount(store, "collection", b) - likeCount(store, "collection", a) : b.createdAt.localeCompare(a.createdAt));
  const create = <Button onClick={() => openOverlay({ kind: "collection" })}><Plus />New collection</Button>;
  return (
    <div className="stack">
      <PageHeader title="Collections" intro="Albums put in order by someone with a reason." action={create} />
      <Section title="Yours">{mine.length ? <CollectionGrid collections={mine} /> : <Empty title="You have no collections yet">Try albums that changed your life, or the ones that got you through the monsoon.</Empty>}</Section>
      <Section title="From the community">
        <div className="mb-8 flex gap-2"><Chip active={sort === "liked"} onClick={() => setSort("liked")}>Most liked</Chip><Chip active={sort === "new"} onClick={() => setSort("new")}>Newest</Chip></div>
        <CollectionGrid collections={others} />
      </Section>
    </div>
  );
}
