"use client";

import Link from "next/link";
import { useState } from "react";
import type { User } from "@/types";
import { CommunityCover } from "@/components/communities/community-card";
import { Wordmark } from "@/components/layout/wordmark";
import { AlbumArt } from "@/components/music/artwork";
import { Rating, RatingInput } from "@/components/music/rating";
import { Tagline } from "@/components/onboarding/tagline";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { Plus } from "@/components/ui/icons";
import { collections } from "@/data/collections";
import { communities } from "@/data/communities";
import { posts } from "@/data/posts";
import { albums, allUsers, artists, creditOf, getAlbum, pickAlbums } from "@/lib/selectors";
import { actions } from "@/lib/store";
import { cn } from "@/lib/utils";

const shelf = pickAlbums(["nayaab", "ok-computer", "rockstar", "to-pimp-a-butterfly", "blonde", "moosetape", "bismillah", "dil-se", "aavesham", "in-rainbows", "aalas-ka-pedh", "lunch-break", "96"]);
const member = (id: string) => allUsers().find((u) => u.id === id)!;
const languages = [...new Set(albums.map((a) => a.language))].filter((l) => ["Hindi", "Punjabi", "Tamil", "Malayalam", "English"].includes(l));
const listOf = (words: string[]) => `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

const steps = [
  ["Name your top five", "Five albums, in order. They become your shelf, and the first thing people see."],
  ["Meet your matches", "See who shares your artists and albums, and which communities talk about them."],
  ["Say what you think", "Rate an album, write the review, start the argument. Your feed follows your taste."],
];

const questions = [
  ["Does SIDE A play music?", "No. It is a place to rate, review and talk about albums. Keep listening wherever you already listen."],
  ["Do I need an email or a password?", "No. Pick a name and a username and you are in."],
  ["Where is my information kept?", "In this browser, on this device. Clearing your browser data erases it. You can download a copy from Settings."],
  ["What music is here?", `${albums.length} albums by ${artists.length} artists to begin with, in ${listOf(languages)}.`],
  ["Are the members real?", "No. The artists and albums are real. The members, their posts and their votes were written for this prototype."],
  ["Can I look around first?", "Yes. The demo account opens a profile that already has friends, ratings and collections."],
  ["How do I leave?", "Sign out from Settings. That erases your profile, posts and collections from this browser."],
];

/** One offer, one audience, one main action: create a profile. */
export function Landing({ onStart }: { onStart: () => void }) {
  const start = <Button size="lg" onClick={onStart}>Create your profile</Button>;
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <header className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center px-4">
        <nav aria-label="Main" className="pointer-events-auto flex items-center gap-6 rounded-md border bg-background/80 p-1 pl-4 backdrop-blur-lg">
          <a href="#main" className="flex min-h-11 items-center"><Wordmark className="text-xl" /></a>
          <a href="#how" className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground max-sm:hidden">How it works</a>
          <a href="#questions" className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground max-sm:hidden">Questions</a>
          <Button variant="secondary" className="text-sm" onClick={onStart}>Create your profile</Button>
        </nav>
      </header>

      <main id="main" className="stack mx-auto max-w-page overflow-x-clip px-4 pt-32 pb-section sm:px-8 lg:gap-32 lg:px-12">
        <section className="grid items-center gap-12 lg:min-h-[calc(100dvh-14rem)] lg:grid-cols-2 lg:gap-16">
          <div className="max-w-hero">
            <h1 className="text-hero heading-2 w-fit sm:heading-1 lg:heading-2 xl:heading-1"><span className="sm:block">Your shelf says</span> <span className="sm:block">a lot about you</span></h1>
            <p className="mt-6 max-w-md text-xl text-muted-foreground">Rate albums, argue about them, and find people across India who hear music the way you do.</p>
            <div className="mt-10 flex flex-wrap items-center gap-2">
              {start}
              <Button size="lg" variant="ghost" onClick={() => actions.signInDemo()}>Use the demo account</Button>
            </div>
            <p className="mt-6 max-w-md text-sm text-muted-foreground">No email, no password. Start with {albums.length} albums in {listOf(languages)}.</p>
          </div>
          <div aria-hidden className="grid grid-cols-3 gap-2 lg:grid-cols-4">
            {shelf.map((a, i) => <AlbumArt key={a.id} album={a} eager className={cn(i > 8 && "max-lg:hidden", i === 0 && "lg:col-span-2 lg:row-span-2")} size={i ? 500 : 1000} />)}
          </div>
        </section>

        <section>
          <Tagline lines={["Streaming counts what you played.", "Your shelf shows what you kept."]} />
          <p className="measure mt-8 text-xl text-muted-foreground">A play count cannot tell you why an album got you through a year, or who else it did that for. SIDE A is where you say it, and where someone answers.</p>
        </section>

        <Benefit title="Rate it like you hear it" text="Five bars, half steps, louder is better. Try it on this one."><RateDemo /></Benefit>
        <Benefit flip title="Find people by taste" text="Matches come from the artists and albums you share, never from who has the most followers."><People /></Benefit>
        <Benefit title="Argue in your own language" text={`${communities.length} communities, from Hindi rap to Malayalam film scores. If yours is missing, start it.`}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{["tamil-music", "punjabi-music", "malayalam-music", "indian-hip-hop"].map((id) => <CommunityCover key={id} community={communities.find((c) => c.id === id)!} />)}</div>
        </Benefit>
        <Benefit flip title="Put albums in an order that means something" text="Collections are lists with a reason behind them. Keep them private or let people disagree."><OrderedList /></Benefit>

        <section id="how" className="scroll-mt-24">
          <h2 className="heading-3">How it works</h2>
          <ol className="mt-10 space-y-10">
            {steps.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-4 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
                <span aria-hidden className="heading-2 tabular-nums lg:heading-1">{i + 1}</span>
                <h3 className="heading-4 md:heading-3">{title}</h3>
                <p className="measure text-muted-foreground max-md:col-start-2">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Voice />

        <section id="questions" className="grid scroll-mt-24 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <h2 className="heading-3">Questions people ask</h2>
          <div className="divide-y">
            {questions.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">{q}<Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" /></summary>
                <p className="measure pb-6 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section>
          <h2 className="heading-2 max-w-hero lg:heading-1">Which five would you keep?</h2>
          <p className="mt-6 max-w-md text-xl text-muted-foreground">Making a profile takes five short steps, and you can erase it whenever you like.</p>
          <div className="mt-10">{start}</div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 pb-12 sm:px-8 lg:px-12">
        <Wordmark className="text-xl" />
        <p className="measure text-sm text-muted-foreground">A prototype. The members and their posts are fictional.</p>
        <div className="flex gap-6 text-sm text-muted-foreground"><Link href="/privacy" className="flex min-h-11 items-center hover:text-primary">Privacy</Link><Link href="/privacy#terms" className="flex min-h-11 min-w-11 items-center hover:text-primary">Terms</Link></div>
      </footer>
    </>
  );
}

function Benefit({ title, text, flip, children }: { title: string; text: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-24">
      <div className={cn(flip && "lg:order-2")}><h2 className="heading-3 max-w-md md:heading-2">{title}</h2><p className="mt-4 max-w-md text-xl text-muted-foreground">{text}</p></div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function RateDemo() {
  const [value, setValue] = useState(4);
  const album = getAlbum("in-rainbows")!;
  return (
    <div className="grid items-center gap-6 sm:grid-cols-2 sm:gap-8">
      <AlbumArt album={album} />
      <div><p className="heading-5">{album.title}</p><p className="mt-1 text-sm text-muted-foreground">{creditOf(album)}, {album.year}</p><RatingInput className="mt-6" label={`Rate ${album.title}`} value={value} onChange={setValue} /></div>
    </div>
  );
}

const Person = ({ user, children }: { user: User; children: React.ReactNode }) => (
  <div className="flex items-center gap-4"><Avatar user={user} link={false} className="size-14" /><div className="min-w-0"><p className="font-semibold">{user.name}, {user.location}</p><div className="text-sm text-muted-foreground">{children}</div></div></div>
);

const People = () => <div className="space-y-8">{["meher", "rohan", "gurleen", "nikhil"].map((id) => <Person key={id} user={member(id)}>{member(id).bio}</Person>)}</div>;

function OrderedList() {
  const list = collections.find((c) => c.id === "col6")!;
  return (
    <div>
      <p className="heading-5">{list.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">By {member(list.ownerId).name}</p>
      <ol className="mt-6 space-y-4">
        {pickAlbums(list.albumIds).map((a, i) => (
          <li key={a.id} className="flex items-center gap-4"><span className="type-wide w-8 shrink-0 text-2xl tabular-nums">{i + 1}</span><AlbumArt album={a} size={250} className="size-14 shrink-0" /><div className="min-w-0"><p className="line-clamp-2 font-semibold">{a.title}</p><p className="line-clamp-2 text-sm text-muted-foreground">{creditOf(a)}, {a.year}</p></div></li>
        ))}
      </ol>
    </div>
  );
}

/** A sample review, shown as what it is: an example of what gets written here. */
function Voice() {
  const review = posts.find((p) => p.id === "r1")!;
  const album = getAlbum(review.albumId)!;
  const author = member(review.authorId);
  return (
    <figure className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
      <AlbumArt album={album} />
      <div>
        <blockquote className="heading-4 md:heading-3">{review.body}</blockquote>
        <figcaption className="mt-8 space-y-4"><Rating value={review.rating ?? 0} /><Person user={author}>Sample review of {album.title}</Person></figcaption>
      </div>
    </figure>
  );
}
