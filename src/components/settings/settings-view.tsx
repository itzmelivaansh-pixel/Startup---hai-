"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { Chip, PageHeader, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { openOverlay, toast } from "@/lib/ui-store";

export function SettingsView() {
  const store = useStore();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([actions.exportData()], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: "side-a-data.json" }).click();
    URL.revokeObjectURL(url);
    toast("Your data has been downloaded");
  };
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-16">
      <PageHeader title="Settings" />
      <Section title="Profile">
        <div className="flex flex-wrap items-center gap-4"><Avatar user={store.me} className="size-14" /><div className="flex-1"><p className="font-semibold">{store.me.name}</p><p className="text-muted-foreground">@{store.me.username}</p></div><Button variant="secondary" onClick={() => openOverlay({ kind: "edit-profile" })}>Edit profile</Button></div>
      </Section>
      <Section title="Open the feed on">
        <div className="flex gap-2">{([["for-you", "For you"], ["following", "Following"]] as const).map(([id, label]) => <Chip key={id} active={store.settings.defaultFeed === id} onClick={() => { actions.updateSettings({ defaultFeed: id }); toast("Saved"); }}>{label}</Chip>)}</div>
      </Section>
      <Section title="Muted people">
        {store.muted.length ? <ul className="space-y-4">{store.muted.map((id) => { const u = getUser(store, id); return u && <li key={id} className="flex items-center gap-4"><Avatar user={u} link={false} /><span className="flex-1">{u.name}</span><Button variant="secondary" onClick={() => { actions.toggleMute(id); toast(`Unmuted ${u.name}`); }}>Unmute</Button></li>; })}</ul>
          : <p className="text-muted-foreground">You have not muted anyone. Use the menu on any post to do it.</p>}
      </Section>
      <Section title="Your data">
        <p className="mb-6 text-muted-foreground">This prototype keeps everything in this browser. Nothing you write is sent to a server. <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">Privacy and terms</Link></p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={download}>Download my data</Button>
          {confirming ? (
            <><Button variant="destructive" onClick={() => { actions.signOut(); router.replace("/onboarding"); }}>Erase and sign out</Button><Button variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button></>
          ) : <Button variant="destructive" onClick={() => setConfirming(true)}>Sign out</Button>}
        </div>
        {confirming && <p role="alert" className="mt-4 text-destructive">Signing out erases your profile, posts and collections from this browser.</p>}
      </Section>
    </div>
  );
}
