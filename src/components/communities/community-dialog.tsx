"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { genres as allGenres } from "@/data/genres";
import { Chip } from "@/components/shared/section";
import { ImageField } from "@/components/shared/image-field";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { getCommunity } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { closeOverlay, toast } from "@/lib/ui-store";
import { slugify, uid } from "@/lib/utils";

const tones = ["#7a2338", "#1f5c55", "#234a86", "#8a4b12", "#4c2f80", "#2c5a2a", "#4a4a52"];

export function CommunityDialog() {
  const store = useStore();
  const router = useRouter();
  const [name, setName] = useState("");
  const [script, setScript] = useState("");
  const [description, setDescription] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [tone, setTone] = useState(tones[0]);
  const [cover, setCover] = useState<string>();
  const [error, setError] = useState("");
  const create = () => {
    if (name.trim().length < 3) return setError("Use at least three characters in the name.");
    if (!description.trim()) return setError("Say what the community is for.");
    const id = slugify(name) || uid("community");
    if (getCommunity(store, id)) return setError("That name is taken. Try another one.");
    const ok = actions.createCommunity({
      id, name: name.trim(), script: script.trim() || name.trim(), description: description.trim(), tone, cover, genres,
      memberCount: 0, moderatorIds: ["me"], rules: ["Argue about the music, not the person."],
    });
    if (!ok) return setError("Your browser's storage is full. Try a smaller cover, or none.");
    closeOverlay();
    toast("Community created");
    router.push(`/communities/${id}`);
  };
  return (
    <DialogContent title="Create a community" description="You will be its first member and moderator.">
      <DialogBody>
        <Field label="Name"><Input value={name} maxLength={40} placeholder="Bengali Rock" onChange={(e) => { setName(e.target.value); setError(""); }} /></Field>
        <Field label="Cover lettering" hint="Any script. Optional"><Input value={script} maxLength={16} placeholder="বাংলা রক" onChange={(e) => setScript(e.target.value)} /></Field>
        <Field label="What is it for?"><Textarea className="min-h-20" value={description} maxLength={240} onChange={(e) => { setDescription(e.target.value); setError(""); }} /></Field>
        <div className="space-y-2"><p className="font-semibold">Genres</p>
          <div className="flex flex-wrap gap-2">{allGenres.map((g) => <Chip key={g} active={genres.includes(g)} onClick={() => setGenres(genres.includes(g) ? genres.filter((x) => x !== g) : [...genres, g])}>{g}</Chip>)}</div>
        </div>
        <div className="space-y-2"><p className="font-semibold">Cover</p>
          <div className="flex gap-2">{tones.map((t, i) => <button key={t} type="button" aria-label={`Colour ${i + 1}`} aria-pressed={tone === t} onClick={() => setTone(t)} className="size-9 rounded-sm aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground" style={{ background: t }} />)}</div>
          <ImageField label="photo" value={cover} onChange={setCover} />
        </div>
      </DialogBody>
      <DialogFooter>
        {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
        <Button onClick={create}>Create community</Button>
      </DialogFooter>
    </DialogContent>
  );
}
