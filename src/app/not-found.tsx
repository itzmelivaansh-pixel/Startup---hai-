import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div><h1 className="type-wide text-4xl">This page does not exist</h1><p className="mt-3 text-lg text-muted-foreground">Check the address, or start again from the feed.</p><Link href="/" className="mt-6 inline-block text-lg font-semibold underline underline-offset-4 hover:text-primary">Go to your feed</Link></div>
    </main>
  );
}
