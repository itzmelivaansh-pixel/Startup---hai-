"use client";

import { ImagePlus, X } from "@/components/ui/icons";
import { useState } from "react";
import type { ID, PostType } from "@/types";
import { postTypes } from "@/components/feed/post-meta";
import { AlbumPicker } from "@/components/music/album-picker";
import { AlbumLine } from "@/components/music/album-card";
import { Chip } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { readImage } from "@/lib/image";
import { artists, getAlbum, getCommunities } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { closeOverlay, openOverlay, toast, type Overlay } from "@/lib/ui-store";

const LIMIT = 2000;

export function PostDialog({ preset }: { preset: Extract<Overlay, { kind: "post" }> }) {
  const store = useStore();
  const [type, setType] = useState<PostType>(preset.type ?? "discussion");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [albumId, setAlbumId] = useState<ID | undefined>(preset.albumId);
  const [artistId, setArtistId] = useState<ID>(preset.artistId ?? "");
  const [communityId, setCommunityId] = useState<ID>(preset.communityId ?? "");
  const [image, setImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const album = getAlbum(albumId);

  const publish = () => {
    if (!body.trim()) return setError("Write something first.");
    if (type === "image" && !image) return setError("Add a photo, or switch to another post type.");
    if (type === "recommendation" && !albumId) return setError("Choose the album you are recommending.");
    const id = actions.createPost({
      type, body: body.trim(), title: title.trim() || undefined, albumId, artistId: artistId || undefined,
      communityId: communityId || undefined, image: image || undefined, imageAlt: imageAlt.trim() || undefined,
    });
    if (!id) return setError("Your browser's storage is full. Remove the photo, or delete an older photo post, then publish again.");
    closeOverlay();
    toast("Published", { href: `/post/${id}`, action: "View post" });
  };

  return (
    <DialogContent title="Write a post">
      <DialogBody>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Post type">
          {(Object.keys(postTypes) as PostType[]).map((t) => (
            <Chip key={t} active={type === t} onClick={() => { if (t === "review" && albumId) openOverlay({ kind: "review", albumId }); else { setType(t); setError(""); } }}>{postTypes[t].label}</Chip>
          ))}
        </div>
        {type === "review" ? (
          <div className="space-y-3">
            <p className="font-semibold">Which album are you reviewing?</p>
            <AlbumPicker value={[]} max={1} first={store.me.favouriteIds} onChange={([id]) => openOverlay({ kind: "review", albumId: id })} />
          </div>
        ) : (
          <>
            <Field label="Title" hint="Optional"><Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Field label={postTypes[type].prompt} hint={body.length > LIMIT - 300 ? `${LIMIT - body.length} left` : undefined}>
              <Textarea value={body} maxLength={LIMIT} onChange={(e) => { setBody(e.target.value); setError(""); }} />
            </Field>
            {type === "image" && (image ? (
              <div className="space-y-3">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  <img src={image} alt="" className="max-h-64 w-full rounded-md bg-card object-contain" />
                  <Button size="icon" variant="secondary" aria-label="Remove photo" className="absolute top-2 right-2" onClick={() => setImage("")}><X /></Button>
                </div>
                <Field label="Describe the photo" hint="For people using screen readers"><Input value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} /></Field>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md bg-card py-8 font-semibold text-muted-foreground focus-within:outline-2 focus-within:outline-ring hover:bg-border hover:text-foreground">
                <ImagePlus className="size-5" />Choose a photo
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) try { setImage(await readImage(file)); setError(""); } catch (err) { setError((err as Error).message); }
                }} />
              </label>
            ))}
            {album ? (
              <AlbumLine album={album}><Button size="icon" variant="ghost" aria-label={`Remove ${album.title}`} onClick={() => setAlbumId(undefined)}><X /></Button></AlbumLine>
            ) : picking || type === "recommendation" ? (
              <AlbumPicker value={[]} max={1} first={store.me.favouriteIds} className="max-h-64" onChange={([id]) => { setAlbumId(id); setPicking(false); setError(""); }} />
            ) : <Button variant="secondary" onClick={() => setPicking(true)}>Attach an album</Button>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Community"><Select value={communityId} onChange={(e) => setCommunityId(e.target.value)}><option value="">My followers</option>{getCommunities(store).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
              {!album && <Field label="Artist"><Select value={artistId} onChange={(e) => setArtistId(e.target.value)}><option value="">None</option>{[...artists].sort((a, b) => a.name.localeCompare(b.name)).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select></Field>}
            </div>
          </>
        )}
      </DialogBody>
      {type !== "review" && (
        <DialogFooter>
          {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
          <Button onClick={publish}>Publish</Button>
        </DialogFooter>
      )}
    </DialogContent>
  );
}
