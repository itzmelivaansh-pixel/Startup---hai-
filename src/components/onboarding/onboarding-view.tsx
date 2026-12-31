"use client";

import { ArrowLeft, Check } from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cities, genres as allGenres } from "@/data/genres";
import { users } from "@/data/users";
import { CommunityCover } from "@/components/communities/community-card";
import { Wordmark } from "@/components/layout/wordmark";
import { Landing } from "@/components/onboarding/landing";
import { AlbumPicker } from "@/components/music/album-picker";
import { ArtistImage } from "@/components/music/artwork";
import { usernameError } from "@/components/profile/edit-profile-dialog";
import { Avatar } from "@/components/shared/avatar";
import { Chip } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { albums, artists, tasteMatch } from "@/lib/selectors";
import { communities } from "@/data/communities";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ID, User } from "@/types";

const steps = ["Who are you?", "What do you listen to?", "Who do you never skip?", "Pick your top five", "Start with company"];
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export function OnboardingView() {
  const router = useRouter();
  const { session } = useStore();
  const [step, setStep] = useState(-1);

  useEffect(() => { if (session !== "none") router.replace("/"); }, [session, router]);
  if (session !== "none") return <div className="grid min-h-dvh place-items-center"><Wordmark className="text-3xl" /></div>;
  return step < 0 ? <Landing onStart={() => { window.scrollTo(0, 0); setStep(0); }} /> : <Steps step={step} setStep={setStep} />;
}

function Steps({ step, setStep }: { step: number; setStep: (n: number) => void }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", location: "", genres: [] as string[], artistIds: [] as ID[], topIds: [] as ID[] });
  const [follow, setFollow] = useState<ID[] | null>(null);
  const [join, setJoin] = useState<ID[] | null>(null);
  const [touched, setTouched] = useState(false);
  const put = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const draft: User = { id: "me", bio: "", followerCount: 0, followingIds: [], favouriteIds: form.topIds, ...form };
  const people = [...users].sort((a, b) => tasteMatch(draft, b).score - tasteMatch(draft, a).score).slice(0, 5);
  const wanted = (c: typeof communities[0]) => c.genres.filter((g) => form.genres.includes(g)).length + (artists.some((a) => form.artistIds.includes(a.id) && a.communityId === c.id) ? 1 : 0);
  const rooms = [...communities].sort((a, b) => wanted(b) - wanted(a)).slice(0, 4);
  const following = follow ?? people.slice(0, 3).map((u) => u.id);
  const joining = join ?? rooms.slice(0, 2).map((c) => c.id);

  const likely = (a: { genres: string[] }) => a.genres.filter((g) => form.genres.includes(g)).length;
  const sortedArtists = [...artists].sort((a, b) => likely(b) - likely(a));
  const sortedAlbums = [...albums].sort((a, b) => likely(b) + (form.artistIds.includes(b.artistId) ? 9 : 0) - likely(a) - (form.artistIds.includes(a.artistId) ? 9 : 0)).map((a) => a.id);

  const nameBad = form.name.trim() ? "" : "Tell people what to call you.";
  const userBad = usernameError(form.username);
  const hints = ["", `${Math.max(0, 3 - form.genres.length)} more to go`, `${Math.max(0, 3 - form.artistIds.length)} more to go`, `${5 - form.topIds.length} more to go`, ""];
  const ok = [!nameBad && !userBad, form.genres.length >= 3, form.artistIds.length >= 3, form.topIds.length === 5, true][step];
  const finish = () => {
    actions.register({ ...form, name: form.name.trim(), favouriteIds: form.topIds, followingIds: following }, joining);
    router.replace("/");
  };
  const next = () => {
    if (!ok) return setTouched(true);
    setTouched(false);
    window.scrollTo(0, 0);
    if (step === 4) finish(); else setStep(step + 1);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <button type="button" onClick={() => setStep(step - 1)} aria-label="Back" className="-ml-3 grid size-11 place-items-center rounded-md hover:bg-card"><ArrowLeft className="size-5" /></button>
        <div className="flex h-6 items-end gap-1" role="img" aria-label={`Step ${step + 1} of ${steps.length}`}>{steps.map((s, i) => <span key={s} className={cn("w-3", i <= step ? "bg-primary" : "bg-border")} style={{ height: `${44 + i * 14}%` }} />)}</div>
      </header>
      <form className="flex flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); next(); }}>
        <div className="flex-1 pt-8 pb-16">
          <h1 className="heading-2 ">{steps[step]}</h1>
          {step === 0 && (
            <div className="mt-10 max-w-md space-y-6">
              <Field label="Name" error={touched ? nameBad : ""}><Input autoFocus value={form.name} maxLength={40} autoComplete="name" onChange={(e) => put({ name: e.target.value })} /></Field>
              <Field label="Username" error={touched ? userBad : ""}><Input value={form.username} maxLength={20} autoCapitalize="none" autoComplete="off" onChange={(e) => put({ username: e.target.value.toLowerCase().replace(/\s/g, "") })} /></Field>
              <Field label="City" hint="Optional"><Input list="cities" value={form.location} maxLength={40} onChange={(e) => put({ location: e.target.value })} /></Field>
              <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
          )}
          {step === 1 && (
            <><p className="mt-4 text-xl text-muted-foreground">Choose at least three.</p>
              <div className="mt-10 flex flex-wrap gap-2">{allGenres.map((g) => <Chip key={g} active={form.genres.includes(g)} onClick={() => put({ genres: flip(form.genres, g) })}>{g}</Chip>)}</div></>
          )}
          {step === 2 && (
            <><p className="mt-4 text-xl text-muted-foreground">Choose at least three. Your genres come first.</p>
              <div className="mt-10 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-5">
                {sortedArtists.map((a) => {
                  const on = form.artistIds.includes(a.id);
                  return (
                    <button key={a.id} type="button" aria-pressed={on} onClick={() => put({ artistIds: flip(form.artistIds, a.id) })} className="group min-w-0 text-center">
                      <span className="relative block"><ArtistImage artist={a} className={on ? "outline-2 outline-offset-2 outline-primary" : ""} />{on && <span className="absolute right-0 bottom-0 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}</span>
                      <span className="mt-3 block truncate text-sm group-hover:text-primary">{a.name}</span>
                    </button>
                  );
                })}
              </div></>
          )}
          {step === 3 && (
            <><p className="mt-4 mb-10 text-xl text-muted-foreground">Five albums, in order. They go on your shelf, and you can change them whenever you like.</p>
              <AlbumPicker max={5} value={form.topIds} first={sortedAlbums} onChange={(topIds) => put({ topIds })} className="max-h-none overflow-visible sm:grid-cols-5" /></>
          )}
          {step === 4 && (
            <div className="mt-4 space-y-12">
              <p className="text-xl text-muted-foreground">These people and communities fit what you picked. Keep the ones you want in your feed.</p>
              <ul className="-mx-3 space-y-1">
                {people.map((u) => {
                  const on = following.includes(u.id);
                  return (
                    <li key={u.id}><button type="button" aria-pressed={on} onClick={() => setFollow(flip(following, u.id))} className="flex w-full items-center gap-4 rounded-md p-3 text-left hover:bg-card">
                      <Avatar user={u} link={false} /><span className="min-w-0 flex-1"><span className="block font-semibold">{u.name}</span><span className="line-clamp-1 text-sm text-muted-foreground">{u.bio}</span></span>
                      <span className="shrink-0 text-sm text-muted-foreground">{tasteMatch(draft, u).score}% match</span>
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground")}>{on && <Check className="size-4" />}</span>
                    </button></li>
                  );
                })}
              </ul>
              <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                {rooms.map((c) => {
                  const on = joining.includes(c.id);
                  return <button key={c.id} type="button" aria-pressed={on} onClick={() => setJoin(flip(joining, c.id))} className="group min-w-0 text-left"><CommunityCover community={c} className={on ? "outline-2 outline-offset-2 outline-primary" : ""} /><span className="mt-3 flex items-center gap-2 font-semibold group-hover:text-primary">{c.name}{on && <Check className="size-4 text-primary" />}</span></button>;
                })}
              </div>
            </div>
          )}
        </div>
        <footer className="sticky bottom-0 -mx-4 flex items-center justify-between gap-4 border-t bg-background px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8">
          <p className={cn(touched && !ok ? "text-destructive" : "text-muted-foreground")} role={touched && !ok ? "alert" : undefined}>{!ok && hints[step]}</p>
          <Button type="submit" size="lg" disabled={step > 0 && !ok}>{step === 4 ? "Open my feed" : "Continue"}</Button>
        </footer>
      </form>
    </main>
  );
}
