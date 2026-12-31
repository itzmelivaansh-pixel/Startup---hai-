import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/layout/wordmark";

export const metadata: Metadata = { title: "Privacy and terms", description: "What SIDE A keeps, where it is kept, and what to expect from a prototype." };

const privacy = [
  ["What is kept", "Your profile, ratings, posts, comments and collections are saved in this browser, on this device. There is no account on a server and nothing to log in to."],
  ["What leaves your device", "Album covers and artist photos load from Deezer, Apple Music and the Cover Art Archive, so those services can see that your browser asked for a picture. What you write and rate is not sent anywhere."],
  ["How to erase it", "Sign out from Settings, or clear this site's data in your browser. Either one removes everything. You can download a copy first."],
];
const terms = [
  ["This is a prototype", "SIDE A is being built. Features can change, and anything saved in your browser can be lost, so keep a copy of writing you care about."],
  ["What is real", "The artists and albums are real. The members, reviews, votes and member counts are fictional."],
  ["Artwork", "Covers and photos belong to their owners and are shown to identify the music."],
];

const Part = ({ id, title, items }: { id?: string; title: string; items: string[][] }) => (
  <section id={id} className="scroll-mt-12">
    <h2 className="heading-3">{title}</h2>
    <dl className="mt-8 space-y-8">{items.map(([t, d]) => <div key={t}><dt className="heading-5">{t}</dt><dd className="measure mt-2 text-muted-foreground">{d}</dd></div>)}</dl>
  </section>
);

export default function PrivacyPage() {
  return (
    <main className="stack mx-auto max-w-2xl px-4 py-6 sm:px-8">
      <div>
        <Link href="/" aria-label="SIDE A, back to the start" className="inline-flex min-h-11 items-center"><Wordmark /></Link>
        <h1 className="heading-2 mt-16">Privacy and terms</h1>
      </div>
      <Part title="Privacy" items={privacy} />
      <Part id="terms" title="Terms" items={terms} />
      <Link href="/" className="flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-primary">Back to SIDE A</Link>
    </main>
  );
}
