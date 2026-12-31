import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div><h1 className="heading-2">This page does not exist</h1><p className="mt-4 text-muted-foreground">Check the address, or start again from the feed.</p><Link href="/" className="mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-primary">Go to your feed</Link></div>
    </main>
  );
}
