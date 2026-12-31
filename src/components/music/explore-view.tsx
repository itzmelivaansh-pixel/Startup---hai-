"use client";

import { Layers, ListOrdered } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CommunityCard } from "@/components/communities/community-card";
import { TrendingDiscussions } from "@/components/feed/home-view";
import { AlbumGrid, AlbumLine, AlbumRow } from "@/components/music/album-card";
import { ArtistTile } from "@/components/music/artwork";
import { UserLine } from "@/components/profile/user-line";
import { Chip, Empty, PageHeader, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { genres, languages } from "@/data/genres";
import { albums, artists, getCommunities, getRating, mostDiscussedArtists, recommendedUsers, search, trendingAlbums } from "@/lib/selectors";
import { useStore, type State } from "@/lib/store";

export function ExploreView() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  return (
    <>
      <MobileSearch key={q} initial={q} focus={params.has("focus")} />
      {q ? <Results key={q} q={q} /> : <Discover />}
    </>
  );
}

function MobileSearch({ initial, focus }: { initial: string; focus: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus]);
  return (
    <form role="search" className="pb-6 md:hidden" onSubmit={(e) => {
      e.preventDefault();
      const q = String(new FormData(e.currentTarget).get("q")).trim();
      router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
      ref.current?.blur();
    }}>
      <Input ref={ref} name="q" type="search" defaultValue={initial} placeholder="Search artists, albums, tracks, people" aria-label="Search" className="h-12" />
    </form>
  );
}

function Results({ q }: { q: string }) {
  const r = search(useStore(), q);
  const [tab, setTab] = useState("all");
  const groups = [
    { id: "albums", label: "Albums", n: r.albums.length, view: <AlbumGrid albums={r.albums} /> },
    { id: "artists", label: "Artists", n: r.artists.length, view: <div className="grid grid-cols-3 gap-5 sm:grid-cols-5 lg:grid-cols-6">{r.artists.map((a) => <ArtistTile key={a.id} artist={a} />)}</div> },
    { id: "tracks", label: "Tracks", n: r.tracks.length, view: (
      <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
        {r.tracks.map(({ track, album }) => <li key={album.id + track}><p className="mb-1.5 font-semibold">{track}</p><AlbumLine album={album} /></li>)}
      </ul>) },
    { id: "users", label: "People", n: r.users.length, view: <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{r.users.map((u) => <UserLine key={u.id} user={u} />)}</div> },
    { id: "communities", label: "Communities", n: r.communities.length, view: <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{r.communities.map((c) => <CommunityCard key={c.id} community={c} />)}</div> },
  ].filter((g) => g.n);
  return (
    <>
      <PageHeader title={`Results for “${q}”`} action={<Button asChild variant="outline"><Link href="/explore">Clear search</Link></Button>} />
      {!r.total && <Empty title="Nothing matches that">Check the spelling, or try a genre, a language or a city.</Empty>}
      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter results">
          <Chip active={tab === "all"} onClick={() => setTab("all")}>All {r.total}</Chip>
          {groups.map((g) => <Chip key={g.id} active={tab === g.id} onClick={() => setTab(g.id)}>{g.label} {g.n}</Chip>)}
        </div>
      )}
      {groups.filter((g) => tab === "all" || tab === g.id).map((g) => <Section key={g.id} title={g.label}>{g.view}</Section>)}
    </>
  );
}

function Discover() {
  const store = useStore();
  const trending = trendingAlbums(store);
  const popular = mostDiscussedArtists(store).slice(0, 6).map((x) => x.artist);
  const people = recommendedUsers(store).slice(0, 6);
  const communities = [...getCommunities(store)].sort((a, b) => b.memberCount - a.memberCount).slice(0, 3);
  return (
    <>
      <PageHeader title="Explore" />
      <div className="mb-4 grid grid-cols-2 gap-3 md:hidden">
        <Button asChild variant="secondary" size="lg"><Link href="/rankings"><ListOrdered />Rankings</Link></Button>
        <Button asChild variant="secondary" size="lg"><Link href="/collections"><Layers />Collections</Link></Button>
      </div>
      <Section title="Trending albums" className="pt-0"><AlbumRow albums={trending.slice(0, 5)} /></Section>
      <Regional store={store} />
      <Section title="Underground discoveries" href="/communities/underground-music-india" more="Join the conversation"><AlbumRow albums={albums.filter((a) => a.underground)} /></Section>
      <Section title="Popular artists">
        <div className="grid grid-cols-3 gap-5 sm:grid-cols-6">{popular.map((a) => <ArtistTile key={a.id} artist={a} />)}</div>
      </Section>
      <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
        <div id="discussions" className="scroll-mt-20"><Section title="Trending discussions"><TrendingDiscussions count={6} /></Section></div>
        <div id="people" className="scroll-mt-20"><Section title="People with your taste">
          {people.length ? <div className="space-y-5">{people.map((u) => <UserLine key={u.id} user={u} />)}</div> : <p className="text-muted-foreground">You follow everyone here. Impressive.</p>}
        </Section></div>
      </div>
      <Section title="Popular communities" href="/communities"><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{communities.map((c) => <CommunityCard key={c.id} community={c} />)}</div></Section>
      <Catalogue store={store} />
    </>
  );
}

function Regional({ store }: { store: State }) {
  const [language, setLanguage] = useState("Hindi");
  const native: Record<string, string> = { Hindi: "हिन्दी", Punjabi: "ਪੰਜਾਬੀ", Tamil: "தமிழ்", Malayalam: "മലയാളം" };
  const list = trendingAlbums(store).filter((a) => a.region === "India" && a.language === language);
  const makers = artists.filter((x) => albums.some((a) => a.artistId === x.id && a.language === language));
  return (
    <Section title="Regional Indian music">
      <div className="no-scrollbar mb-5 flex gap-6 overflow-x-auto" role="group" aria-label="Language">
        {Object.entries(native).map(([name, script]) => (
          <button key={name} type="button" aria-pressed={language === name} onClick={() => setLanguage(name)} className="shrink-0 text-left text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-primary">
            <span className="block text-3xl leading-tight font-extrabold sm:text-4xl">{script}</span><span className="text-sm">{name}</span>
          </button>
        ))}
      </div>
      <AlbumRow albums={list.slice(0, 5)} />
      <p className="mt-4 text-muted-foreground">Artists to start with: {makers.slice(0, 5).map((m, i) => <span key={m.id}>{i > 0 && ", "}<Link href={`/artists/${m.id}`} className="text-foreground underline decoration-input underline-offset-4 hover:text-primary">{m.name}</Link></span>)}</p>
    </Section>
  );
}

const sorts = {
  rating: { label: "Highest rated", by: (s: State) => (a: typeof albums[0], b: typeof albums[0]) => getRating(s, b).average - getRating(s, a).average },
  count: { label: "Most rated", by: (s: State) => (a: typeof albums[0], b: typeof albums[0]) => getRating(s, b).count - getRating(s, a).count },
  newest: { label: "Newest", by: () => (a: typeof albums[0], b: typeof albums[0]) => b.year - a.year },
  oldest: { label: "Oldest", by: () => (a: typeof albums[0], b: typeof albums[0]) => a.year - b.year },
  title: { label: "A to Z", by: () => (a: typeof albums[0], b: typeof albums[0]) => a.title.localeCompare(b.title) },
};

function Catalogue({ store }: { store: State }) {
  const none = { genre: "", language: "", region: "", decade: "" };
  const [f, setF] = useState(none);
  const [sort, setSort] = useState<keyof typeof sorts>("rating");
  const [limit, setLimit] = useState(15);
  const list = albums.filter((a) =>
    (!f.genre || a.genres.includes(f.genre)) && (!f.language || a.language === f.language) &&
    (!f.region || a.region === f.region) && (!f.decade || Math.floor(a.year / 10) * 10 === Number(f.decade)),
  ).sort(sorts[sort].by(store));
  const pick = (key: keyof typeof none, label: string, options: [string, string][]) => (
    <label className="min-w-0"><span className="mb-1 block text-sm text-muted-foreground">{label}</span>
      <Select value={f[key]} onChange={(e) => { setF({ ...f, [key]: e.target.value }); setLimit(15); }}><option value="">Any</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
    </label>
  );
  const same = (xs: string[]) => xs.map((x): [string, string] => [x, x]);
  return (
    <Section title="Browse every album">
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {pick("genre", "Genre", same(genres.filter((g) => albums.some((a) => a.genres.includes(g)))))}
        {pick("language", "Language", same(languages))}
        {pick("region", "From", [["India", "India"], ["International", "Elsewhere"]])}
        {pick("decade", "Decade", [2020, 2010, 2000, 1990, 1970].map((d): [string, string] => [String(d), `${d}s`]))}
        <label className="min-w-0"><span className="mb-1 block text-sm text-muted-foreground">Sort by</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)}>{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select>
        </label>
      </div>
      <p className="mb-4 text-muted-foreground" aria-live="polite">{list.length === 1 ? "1 album" : `${list.length} albums`}</p>
      {list.length ? <AlbumGrid albums={list.slice(0, limit)} /> : <Empty title="No album fits all of those" action={<Button variant="outline" onClick={() => setF(none)}>Clear filters</Button>} />}
      {list.length > limit && <div className="pt-8 text-center"><Button variant="outline" onClick={() => setLimit(limit + 15)}>Show more</Button></div>}
    </Section>
  );
}
