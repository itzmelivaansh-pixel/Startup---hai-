"use client";

import { Check, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlbumLine } from "@/components/music/album-card";
import { AlbumPicker } from "@/components/music/album-picker";
import { Chip } from "@/components/shared/section";
import { ImageField } from "@/components/shared/image-field";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { getAlbum, getCollection, getCollections } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { closeOverlay, openOverlay, toast } from "@/lib/ui-store";

export function AddToCollectionDialog({ albumId }: { albumId: string }) {
  const store = useStore();
  const mine = getCollections(store).filter((c) => c.ownerId === "me");
  const album = getAlbum(albumId)!;
  return (
    <DialogContent title="Add to a collection">
      <DialogBody>
        <AlbumLine album={album} />
        <ul className="space-y-1">
          {mine.map((c) => {
            const has = c.albumIds.includes(albumId);
            return (
              <li key={c.id}>
                <button type="button" aria-pressed={has} className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-3 text-left hover:bg-secondary"
                  onClick={() => { actions.updateCollection(c, { albumIds: has ? c.albumIds.filter((i) => i !== albumId) : [...c.albumIds, albumId] }); toast(has ? `Removed from ${c.title}` : `Added to ${c.title}`, { href: `/collections/${c.id}`, action: "Open" }); }}>
                  <span><span className="block font-semibold">{c.title}</span><span className="text-sm text-muted-foreground">{c.albumIds.length} albums</span></span>
                  {has ? <Check className="size-5 text-primary" /> : <Plus className="size-5 text-muted-foreground" />}
                </button>
              </li>
            );
          })}
        </ul>
        {!mine.length && <p className="text-muted-foreground">You have no collections yet. Start one with this album.</p>}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={() => openOverlay({ kind: "collection", albumId })}>New collection</Button>
        <Button onClick={closeOverlay}>Done</Button>
      </DialogFooter>
    </DialogContent>
  );
}

export function CollectionDialog({ albumId, editId }: { albumId?: string; editId?: string }) {
  const store = useStore();
  const router = useRouter();
  const editing = editId ? getCollection(store, editId) : undefined;
  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [visibility, setVisibility] = useState(editing?.visibility ?? "public");
  const [cover, setCover] = useState(editing?.cover);
  const [albumIds, setAlbumIds] = useState(editing?.albumIds ?? (albumId ? [albumId] : []));
  const [error, setError] = useState("");
  const save = () => {
    if (!title.trim()) return setError("Give the collection a title.");
    const input = { title: title.trim(), description: description.trim(), visibility, cover, albumIds };
    const id = editing ? (actions.updateCollection(editing, input) ? editing.id : null) : actions.createCollection(input);
    if (!id) return setError("Your browser's storage is full. Try a smaller cover, or none.");
    closeOverlay();
    toast(editing ? "Collection saved" : "Collection created");
    router.push(`/collections/${id}`);
  };
  return (
    <DialogContent title={editing ? "Edit collection" : "New collection"}>
      <DialogBody>
        <Field label="Title"><Input value={title} maxLength={80} placeholder="Albums that changed my life" onChange={(e) => { setTitle(e.target.value); setError(""); }} /></Field>
        <Field label="Description" hint="Optional"><Textarea className="min-h-20" maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <div className="space-y-2"><p className="font-semibold">Who can see it</p>
          <div className="flex gap-2">
            <Chip active={visibility === "public"} onClick={() => setVisibility("public")}>Everyone</Chip>
            <Chip active={visibility === "private"} onClick={() => setVisibility("private")}>Only me</Chip>
          </div>
        </div>
        <div className="space-y-2"><p className="font-semibold">Cover <span className="font-normal text-muted-foreground">(artwork from the albums is used otherwise)</span></p><ImageField label="cover" value={cover} onChange={setCover} /></div>
        <div className="space-y-2"><p className="font-semibold">Albums</p><AlbumPicker value={albumIds} onChange={setAlbumIds} first={store.me.favouriteIds} className="max-h-56" /></div>
      </DialogBody>
      <DialogFooter>
        {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
        <Button onClick={save}>{editing ? "Save changes" : "Create collection"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
