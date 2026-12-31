"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { cities, genres as allGenres } from "@/data/genres";
import { AlbumPicker } from "@/components/music/album-picker";
import { Chip } from "@/components/shared/section";
import { ImageField } from "@/components/shared/image-field";
import { Button } from "@/components/ui/button";
import { DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { allUsers, artists } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { closeOverlay, toast } from "@/lib/ui-store";

export const usernameError = (name: string) =>
  !/^[a-z0-9_]{3,20}$/.test(name) ? "Use 3 to 20 lowercase letters, numbers or underscores."
    : allUsers().some((u) => u.username === name) ? "That username is taken." : "";

export function EditProfileDialog() {
  const { me } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [form, setForm] = useState(me);
  const [error, setError] = useState("");
  const put = (patch: Partial<typeof me>) => { setForm((f) => ({ ...f, ...patch })); setError(""); };
  const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const save = () => {
    if (!form.name.trim()) return setError("Your name cannot be empty.");
    const bad = usernameError(form.username);
    if (bad) return setError(bad);
    const favouriteIds = [...new Set([...me.favouriteIds, ...form.topIds])];
    if (!actions.updateProfile({ ...form, name: form.name.trim(), favouriteIds })) return setError("Your browser's storage is full. Try a smaller photo.");
    closeOverlay();
    toast("Profile saved");
    if (form.username !== me.username && pathname === `/profile/${me.username}`) router.replace(`/profile/${form.username}`);
  };
  return (
    <DialogContent title="Edit profile">
      <DialogBody>
        <ImageField label="photo" value={form.avatar} max={320} onChange={(avatar) => put({ avatar })} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Name"><Input value={form.name} maxLength={40} onChange={(e) => put({ name: e.target.value })} /></Field>
          <Field label="Username"><Input value={form.username} maxLength={20} autoCapitalize="none" onChange={(e) => put({ username: e.target.value.toLowerCase() })} /></Field>
        </div>
        <Field label="Bio" hint={`${160 - form.bio.length} left`}><Textarea className="min-h-20" maxLength={160} value={form.bio} onChange={(e) => put({ bio: e.target.value })} /></Field>
        <Field label="Location"><Input list="cities" value={form.location} maxLength={40} onChange={(e) => put({ location: e.target.value })} /></Field>
        <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="space-y-2"><p className="font-semibold">Genres</p><div className="flex flex-wrap gap-2">{allGenres.map((g) => <Chip key={g} active={form.genres.includes(g)} onClick={() => put({ genres: flip(form.genres, g) })}>{g}</Chip>)}</div></div>
        <div className="space-y-2"><p className="font-semibold">Favourite artists</p><div className="flex flex-wrap gap-2">{artists.map((a) => <Chip key={a.id} active={form.artistIds.includes(a.id)} onClick={() => put({ artistIds: flip(form.artistIds, a.id) })}>{a.name}</Chip>)}</div></div>
        <div className="space-y-2"><p className="font-semibold">Top five <span className="font-normal text-muted-foreground">(in the order you pick them)</span></p><AlbumPicker max={5} value={form.topIds} first={me.favouriteIds} onChange={(topIds) => put({ topIds })} className="max-h-56" /></div>
      </DialogBody>
      <DialogFooter>
        {error && <p role="alert" className="mr-auto text-sm text-destructive">{error}</p>}
        <Button onClick={save}>Save changes</Button>
      </DialogFooter>
    </DialogContent>
  );
}
