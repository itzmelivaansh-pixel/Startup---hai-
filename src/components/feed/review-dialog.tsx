"use client";

import { useState } from "react";
import { AlbumLine } from "@/components/music/album-card";
import { RatingInput } from "@/components/music/rating";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/input";
import { getAlbum, getMyReview } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { closeOverlay, toast } from "@/lib/ui-store";

export function ReviewDialog({ albumId }: { albumId: string }) {
  const store = useStore();
  const album = getAlbum(albumId)!;
  const existing = getMyReview(store, albumId);
  const [rating, setRating] = useState(existing?.rating ?? store.ratings[albumId] ?? 0);
  const [body, setBody] = useState(existing?.body ?? "");
  const [error, setError] = useState("");
  const save = () => {
    if (!rating) return setError("Set a rating first.");
    if (body.trim().length < 10) return setError("Write at least a sentence.");
    if (!actions.saveReview(albumId, rating, body.trim(), existing?.id)) return setError("Your browser's storage is full, so the review was not saved.");
    closeOverlay();
    toast(existing ? "Review updated" : "Review published", { href: `/albums/${albumId}`, action: "View album" });
  };
  return (
    <DialogContent title={existing ? "Edit your review" : "Write a review"}>
      <DialogBody>
        <AlbumLine album={album} />
        <div><p className="mb-2 font-semibold">Your rating</p><RatingInput label={`Rate ${album.title}`} value={rating} onChange={(n) => { setRating(n); setError(""); }} /></div>
        <Field label="Your review" hint="First impressions count"><Textarea className="min-h-32" value={body} maxLength={4000} onChange={(e) => { setBody(e.target.value); setError(""); }} placeholder="Where did you hear it, and what stayed with you?" /></Field>
      </DialogBody>
      <DialogFooter>
        {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
        <Button onClick={save}>{existing ? "Update review" : "Publish review"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
