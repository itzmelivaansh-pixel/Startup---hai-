"use client";

import { Search } from "@/components/ui/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CommunityThumb } from "@/components/communities/community-card";
import { AlbumArt, ArtistImage } from "@/components/music/artwork";
import { Avatar } from "@/components/shared/avatar";
import { Input } from "@/components/ui/input";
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

  const row = "flex items-center gap-3 rounded-md p-2 hover:bg-border focus-visible:bg-border";
  const sub = "block truncate text-sm text-muted-foreground";
  return (
    <div ref={root} className="relative w-full max-w-xl"
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); input.current?.focus(); } }}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { router.push(`/explore?q=${encodeURIComponent(q.trim())}`); close(); input.current?.blur(); } }}>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input ref={input} type="search" value={q} aria-label="Search SIDE A" placeholder="Search artists, albums, tracks, people"
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          className="pl-12" />
      </form>
      {open && q.trim() && (
        <div onMouseDown={(e) => e.preventDefault()} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[70dvh] overflow-y-auto animate-fade rounded-md bg-card p-2 shadow-sm">
          {r.artists.slice(0, 3).map((a) => (
            <Link key={a.id} href={`/artists/${a.id}`} className={row}><ArtistImage artist={a} size={250} className="size-11 shrink-0" /><span className="min-w-0"><span className="block truncate">{a.name}</span><span className={sub}>Artist</span></span></Link>
          ))}
          {r.albums.slice(0, 4).map((a) => (
            <Link key={a.id} href={`/albums/${a.id}`} className={row}><AlbumArt album={a} size={250} className="size-11 shrink-0" /><span className="min-w-0"><span className="block truncate">{a.title}</span><span className={sub}>{a.kind} by {creditOf(a)}</span></span></Link>
          ))}
          {r.tracks.slice(0, 3).map(({ track, album }) => (
            <Link key={album.id + track} href={`/albums/${album.id}`} className={row}><AlbumArt album={album} size={250} className="size-11 shrink-0" /><span className="min-w-0"><span className="block truncate">{track}</span><span className={sub}>Track on {album.title}</span></span></Link>
          ))}
          {r.users.slice(0, 3).map((u) => (
            <Link key={u.id} href={`/profile/${u.username}`} className={row}><Avatar user={u} link={false} /><span className="min-w-0"><span className="block truncate">{u.name}</span><span className={sub}>@{u.username}</span></span></Link>
          ))}
          {r.communities.slice(0, 2).map((c) => (
            <Link key={c.id} href={`/communities/${c.id}`} className={row}><CommunityThumb community={c} className="size-11" /><span className="min-w-0"><span className="block truncate">{c.name}</span><span className={sub}>Community</span></span></Link>
          ))}
          {r.total ? (
            <Link href={`/explore?q=${encodeURIComponent(q.trim())}`} className="flex min-h-11 items-center px-2 font-semibold hover:text-primary">See all results for “{q.trim()}”</Link>
          ) : <p className="px-2 py-4 text-muted-foreground">Nothing matches “{q.trim()}”. Try an artist, a track or a city.</p>}
        </div>
      )}
    </div>
  );
}
