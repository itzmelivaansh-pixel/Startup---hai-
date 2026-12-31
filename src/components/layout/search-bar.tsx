"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlbumArt, ArtistImage } from "@/components/music/artwork";
import { Avatar } from "@/components/shared/avatar";
import { creditOf, search } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export function SearchBar() {
  const store = useStore();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const r = search(store, q);
  const close = () => { setOpen(false); setQ(""); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [role=dialog]");
      if (e.key === "/" && !typing) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const row = "flex items-center gap-3 rounded-sm px-2 py-1.5 hover:bg-secondary focus-visible:bg-secondary";
  const sub = "block truncate text-sm text-muted-foreground";
  return (
    <div ref={root} className="relative w-full max-w-xl"
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); input.current?.focus(); } }}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { router.push(`/explore?q=${encodeURIComponent(q.trim())}`); close(); input.current?.blur(); } }}>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" />
        <input ref={input} type="search" value={q} aria-label="Search SIDE A" placeholder="Search artists, albums, tracks, people"
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          className="h-11 w-full rounded-md border border-input bg-background pr-3 pl-11 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none" />
      </form>
      {open && q.trim() && (
        <div onMouseDown={(e) => e.preventDefault()} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[70dvh] overflow-y-auto rounded-md border bg-popover p-2 shadow-2xl shadow-black/60">
          {r.artists.slice(0, 3).map((a) => (
            <Link key={a.id} href={`/artists/${a.id}`} className={row}><ArtistImage artist={a} className="size-10 shrink-0" /><span className="min-w-0"><span className="block truncate">{a.name}</span><span className={sub}>Artist</span></span></Link>
          ))}
          {r.albums.slice(0, 4).map((a) => (
            <Link key={a.id} href={`/albums/${a.id}`} className={row}><AlbumArt album={a} className="size-10 shrink-0" /><span className="min-w-0"><span className="block truncate">{a.title}</span><span className={sub}>{a.kind} by {creditOf(a)}</span></span></Link>
          ))}
          {r.tracks.slice(0, 3).map(({ track, album }) => (
            <Link key={album.id + track} href={`/albums/${album.id}`} className={row}><AlbumArt album={album} className="size-10 shrink-0" /><span className="min-w-0"><span className="block truncate">{track}</span><span className={sub}>Track on {album.title}</span></span></Link>
          ))}
          {r.users.slice(0, 3).map((u) => (
            <Link key={u.id} href={`/profile/${u.username}`} className={row}><Avatar user={u} link={false} /><span className="min-w-0"><span className="block truncate">{u.name}</span><span className={sub}>@{u.username}</span></span></Link>
          ))}
          {r.communities.slice(0, 2).map((c) => (
            <Link key={c.id} href={`/communities/${c.id}`} className={row}><span className="size-10 shrink-0 rounded-sm" style={{ background: c.tone }} /><span className="min-w-0"><span className="block truncate">{c.name}</span><span className={sub}>Community</span></span></Link>
          ))}
          {r.total ? (
            <Link href={`/explore?q=${encodeURIComponent(q.trim())}`} className="mt-1 block rounded-sm border-t px-2 pt-3 pb-2 font-semibold hover:text-primary">See all results for “{q.trim()}”</Link>
          ) : <p className="px-2 py-4 text-muted-foreground">Nothing matches “{q.trim()}”. Try an artist, a track or a city.</p>}
        </div>
      )}
    </div>
  );
}
