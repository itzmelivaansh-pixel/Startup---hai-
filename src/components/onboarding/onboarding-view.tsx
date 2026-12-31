"use client";

import { ArrowLeft, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cities, genres as allGenres } from "@/data/genres";
import { users } from "@/data/users";
import { CommunityCover } from "@/components/communities/community-card";
import { Wordmark } from "@/components/layout/wordmark";
import { AlbumPicker } from "@/components/music/album-picker";
import { AlbumArt, ArtistImage, toneOf } from "@/components/music/artwork";
import { usernameError } from "@/components/profile/edit-profile-dialog";
import { Avatar } from "@/components/shared/avatar";
import { Chip } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { albums, artists, creditOf, pickAlbums, tasteMatch } from "@/lib/selectors";
import { communities } from "@/data/communities";
import { actions, useHydrated, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ID, User } from "@/types";

const steps = ["Who are you?", "What do you listen to?", "Who do you never skip?", "Pick your top five", "Start with company"];
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export function OnboardingView() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { session } = useStore();
  const [step, setStep] = useState(-1);

  useEffect(() => { if (session !== "none") router.replace("/"); }, [session, router]);
  if (!hydrated || session !== "none") return <div className="grid min-h-dvh place-items-center"><Wordmark className="text-4xl" /></div>;
  return step < 0 ? <Welcome onStart={() => setStep(0)} /> : <Steps step={step} setStep={setStep} />;
}

/** The opening screen is a shelf of spines: the product's own signature, with real albums on it. */
function Welcome({ onStart }: { onStart: () => void }) {
  const shelf = pickAlbums(["nayaab", "ok-computer", "rockstar", "blonde", "moosetape", "bismillah", "96", "to-pimp-a-butterfly", "aavesham", "dil-se", "in-rainbows", "aalas-ka-pedh", "lunch-break"]);
  return (
    <main className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col justify-between gap-12 px-6 py-8 sm:px-12 lg:py-12">
        <Wordmark className="text-3xl" />
        <div>
          <h1 className="type-wide max-w-[12ch] text-5xl sm:text-6xl xl:text-7xl">Your shelf says a lot about you.</h1>
          <p className="mt-6 max-w-[42ch] text-xl text-muted-foreground">Rate albums, argue about them, and find people across India who hear music the way you do.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button size="lg" onClick={onStart}>Create your profile</Button>
            <Button size="lg" variant="outline" onClick={() => actions.signInDemo()}>Use the demo account</Button>
          </div>
        </div>
        <p className="max-w-[52ch] text-muted-foreground">A prototype. There is no password, and everything you do stays in this browser. The members and their posts are fictional.</p>
      </div>
      <div aria-hidden className="flex flex-col justify-center gap-1 overflow-hidden bg-deep px-5 py-8 lg:py-0 lg:pr-0 lg:pl-10">
        {shelf.map((a, i) => (
          <div key={a.id} className={cn("flex h-12 items-stretch overflow-hidden rounded-[3px] bg-foreground text-background lg:h-[6.4dvh] lg:rounded-r-none", i > 6 && "max-lg:hidden")} style={{ marginLeft: `${[0, 2, 0, 5, 1, 0, 3, 0, 6, 0, 2, 4, 0][i]}%` }}>
            <span className="w-[8%] shrink-0" style={{ background: toneOf(a.id) }} />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-6 px-4">
              <span className="type-narrow truncate py-1 text-[clamp(1.5rem,4dvh,2.6rem)] leading-tight">{a.title}</span>
              <span className="shrink-0 truncate text-sm font-medium opacity-75 max-sm:hidden">{creditOf(a)}</span>
            </span>
            <AlbumArt album={a} className="h-full w-auto shrink-0 rounded-none" />
          </div>
        ))}
      </div>
    </main>
  );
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
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <button type="button" onClick={() => setStep(step - 1)} aria-label="Back" className="-ml-2 grid size-10 place-items-center rounded-md hover:bg-secondary"><ArrowLeft className="size-5" /></button>
        <div className="flex h-6 items-end gap-1.5" role="img" aria-label={`Step ${step + 1} of ${steps.length}`}>{steps.map((s, i) => <span key={s} className={cn("w-3 rounded-[1px]", i <= step ? "bg-primary" : "bg-input")} style={{ height: `${44 + i * 14}%` }} />)}</div>
      </header>
      <form className="flex flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); next(); }}>
        <div className="flex-1 pt-4 pb-10">
          <h1 className="type-wide text-4xl sm:text-5xl">{steps[step]}</h1>
          {step === 0 && (
            <div className="mt-8 max-w-md space-y-6">
              <Field label="Name" error={touched ? nameBad : ""}><Input autoFocus value={form.name} maxLength={40} autoComplete="name" onChange={(e) => put({ name: e.target.value })} /></Field>
              <Field label="Username" error={touched ? userBad : ""}><Input value={form.username} maxLength={20} autoCapitalize="none" autoComplete="off" onChange={(e) => put({ username: e.target.value.toLowerCase().replace(/\s/g, "") })} /></Field>
              <Field label="City" hint="Optional"><Input list="cities" value={form.location} maxLength={40} onChange={(e) => put({ location: e.target.value })} /></Field>
              <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
          )}
          {step === 1 && (
            <><p className="mt-3 text-lg text-muted-foreground">Choose at least three.</p>
              <div className="mt-8 flex flex-wrap gap-2.5">{allGenres.map((g) => <Chip key={g} active={form.genres.includes(g)} onClick={() => put({ genres: flip(form.genres, g) })} className="h-12 px-5 text-lg">{g}</Chip>)}</div></>
          )}
          {step === 2 && (
            <><p className="mt-3 text-lg text-muted-foreground">Choose at least three. Your genres come first.</p>
              <div className="mt-8 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5">
                {sortedArtists.map((a) => {
                  const on = form.artistIds.includes(a.id);
                  return (
                    <button key={a.id} type="button" aria-pressed={on} onClick={() => put({ artistIds: flip(form.artistIds, a.id) })} className="min-w-0 text-center">
                      <span className="relative block"><ArtistImage artist={a} className={on ? "outline-3 outline-offset-3 outline-primary" : ""} />{on && <span className="absolute right-0 bottom-0 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}</span>
                      <span className="mt-2 block truncate">{a.name}</span>
                    </button>
                  );
                })}
              </div></>
          )}
          {step === 3 && (
            <><p className="mt-3 mb-8 text-lg text-muted-foreground">Five albums, in order. They go on your shelf, and you can change them whenever you like.</p>
              <AlbumPicker max={5} value={form.topIds} first={sortedAlbums} onChange={(topIds) => put({ topIds })} className="max-h-none overflow-visible sm:grid-cols-5" /></>
          )}
          {step === 4 && (
            <div className="mt-3 space-y-8">
              <p className="text-lg text-muted-foreground">These people and communities fit what you picked. Keep the ones you want in your feed.</p>
              <ul className="space-y-1">
                {people.map((u) => {
                  const on = following.includes(u.id);
                  return (
                    <li key={u.id}><button type="button" aria-pressed={on} onClick={() => setFollow(flip(following, u.id))} className="flex w-full items-center gap-4 rounded-md px-2 py-2.5 text-left hover:bg-card">
                      <Avatar user={u} link={false} className="size-12" /><span className="min-w-0 flex-1"><span className="block font-semibold">{u.name}</span><span className="line-clamp-1 text-muted-foreground">{u.bio}</span></span>
                      <span className="shrink-0 text-sm text-muted-foreground">{tasteMatch(draft, u).score}% match</span>
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border", on ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{on && <Check className="size-4" />}</span>
                    </button></li>
                  );
                })}
              </ul>
              <div className="grid grid-cols-2 gap-4">
                {rooms.map((c) => {
                  const on = joining.includes(c.id);
                  return <button key={c.id} type="button" aria-pressed={on} onClick={() => setJoin(flip(joining, c.id))} className="min-w-0 text-left"><CommunityCover community={c} className={on ? "outline-3 outline-offset-2 outline-primary" : "opacity-60"} /><span className="mt-2 flex items-center gap-1.5 font-semibold">{c.name}{on && <Check className="size-4 text-primary" />}</span></button>;
                })}
              </div>
            </div>
          )}
        </div>
        <footer className="sticky bottom-0 -mx-5 flex items-center justify-between gap-4 border-t bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8">
          <p className={cn(touched && !ok ? "text-destructive" : "text-muted-foreground")} role={touched && !ok ? "alert" : undefined}>{!ok && hints[step]}</p>
          <Button type="submit" size="lg" disabled={step > 0 && !ok}>{step === 4 ? "Open my feed" : "Continue"}</Button>
        </footer>
      </form>
    </main>
  );
}
