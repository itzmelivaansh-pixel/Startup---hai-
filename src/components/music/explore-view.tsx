"use client";

import { Layers, ListOrdered } from "@/components/ui/icons";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CommunityGrid } from "@/components/communities/community-card";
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
      <MobileSearch key={`box-${q}`} initial={q} focus={params.has("focus")} />
      {q ? <Results key={`results-${q}`} q={q} /> : <Discover />}
    </>
  );
}

function MobileSearch({ initial, focus }: { initial: string; focus: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus]);
  return (
    <form role="search" className="pb-8 md:hidden" onSubmit={(e) => {
      e.preventDefault();
      const q = String(new FormData(e.currentTarget).get("q")).trim();
      router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
      ref.current?.blur();
    }}>
      <Input ref={ref} name="q" type="search" defaultValue={initial} placeholder="Search artists, albums, tracks, people" aria-label="Search" />
    </form>
  );
}

function Results({ q }: { q: string }) {
  const r = search(useStore(), q);
  const [tab, setTab] = useState("all");
  const groups = [
    { id: "albums", label: "Albums", n: r.albums.length, view: <AlbumGrid albums={r.albums} /> },
    { id: "artists", label: "Artists", n: r.artists.length, view: <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-6">{r.artists.map((a) => <ArtistTile key={a.id} artist={a} />)}</div> },
    { id: "tracks", label: "Tracks", n: r.tracks.length, view: (
      <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        {r.tracks.map(({ track, album }) => <li key={album.id + track}><p className="mb-2 font-semibold">{track}</p><AlbumLine album={album} /></li>)}
      </ul>) },
    { id: "users", label: "People", n: r.users.length, view: <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2">{r.users.map((u) => <UserLine key={u.id} user={u} />)}</div> },
    { id: "communities", label: "Communities", n: r.communities.length, view: <CommunityGrid communities={r.communities} /> },
  ].filter((g) => g.n);
  return (
    <div className="stack">
      <PageHeader title={`Results for “${q}”`} action={<Button asChild variant="secondary"><Link href="/explore">Clear search</Link></Button>} />
      {!r.total && <Empty title="Nothing matches that">Check the spelling, or try a genre, a language or a city.</Empty>}
      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter results">
          <Chip active={tab === "all"} onClick={() => setTab("all")}>All {r.total}</Chip>
          {groups.map((g) => <Chip key={g.id} active={tab === g.id} onClick={() => setTab(g.id)}>{g.label} {g.n}</Chip>)}
        </div>
      )}
      {groups.filter((g) => tab === "all" || tab === g.id).map((g) => <Section key={g.id} title={g.label}>{g.view}</Section>)}
    </div>
  );
}

function Discover() {
  const store = useStore();
  const trending = trendingAlbums(store);
  const popular = mostDiscussedArtists(store).slice(0, 6).map((x) => x.artist);
  const people = recommendedUsers(store).slice(0, 6);
  const communities = [...getCommunities(store)].sort((a, b) => b.memberCount - a.memberCount).slice(0, 3);
  return (
    <div className="stack">
      <div>
        <PageHeader title="Explore" />
      <div className="mt-6 grid grid-cols-2 gap-2 md:hidden">
        <Button asChild variant="secondary" size="lg"><Link href="/rankings"><ListOrdered />Rankings</Link></Button>
        <Button asChild variant="secondary" size="lg"><Link href="/collections"><Layers />Collections</Link></Button>
      </div>
      </div>
      <Section title="Trending albums"><AlbumRow albums={trending.slice(0, 4)} /></Section>
      <Regional store={store} />
      <Section title="Underground discoveries" href="/communities/underground-music-india" more="Join the conversation"><AlbumRow albums={albums.filter((a) => a.underground)} /></Section>
      <Section title="Popular artists">
        <div className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6 md:gap-x-6">{popular.map((a) => <ArtistTile key={a.id} artist={a} />)}</div>
      </Section>
      <div className="grid grid-cols-1 gap-x-16 gap-y-section lg:grid-cols-2">
        <div id="discussions" className="scroll-mt-24"><Section title="Trending discussions"><TrendingDiscussions count={6} /></Section></div>
        <div id="people" className="scroll-mt-24"><Section title="People with your taste">
          {people.length ? <div className="space-y-6">{people.map((u) => <UserLine key={u.id} user={u} />)}</div> : <p className="text-muted-foreground">You follow everyone here. Impressive.</p>}
        </Section></div>
      </div>
      <Section title="Popular communities" href="/communities"><CommunityGrid communities={communities} /></Section>
      <Catalogue store={store} />
    </div>
  );
}

function Regional({ store }: { store: State }) {
  const [language, setLanguage] = useState("Hindi");
  const native: Record<string, string> = { Hindi: "हिन्दी", Punjabi: "ਪੰਜਾਬੀ", Tamil: "தமிழ்", Malayalam: "മലയാളം" };
  const list = trendingAlbums(store).filter((a) => a.region === "India" && a.language === language);
  const makers = artists.filter((x) => albums.some((a) => a.artistId === x.id && a.language === language));
  return (
    <Section title="Regional Indian music">
      <div className="no-scrollbar mb-8 flex gap-8 overflow-x-auto" role="group" aria-label="Language">
        {Object.entries(native).map(([name, script]) => (
          <button key={name} type="button" aria-pressed={language === name} onClick={() => setLanguage(name)} className="shrink-0 text-left text-muted-foreground hover:text-foreground aria-pressed:text-primary">
            <span className="block text-3xl font-bold sm:text-5xl">{script}</span><span className="text-sm">{name}</span>
          </button>
        ))}
      </div>
      <AlbumRow albums={list.slice(0, 4)} />
      <p className="mt-8 text-muted-foreground">Artists to start with: {makers.slice(0, 5).map((m, i) => <span key={m.id}>{i > 0 && ", "}<Link href={`/artists/${m.id}`} className="text-foreground underline underline-offset-4 hover:text-primary">{m.name}</Link></span>)}</p>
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
  const [limit, setLimit] = useState(16);
  const list = albums.filter((a) =>
    (!f.genre || a.genres.includes(f.genre)) && (!f.language || a.language === f.language) &&
    (!f.region || a.region === f.region) && (!f.decade || Math.floor(a.year / 10) * 10 === Number(f.decade)),
  ).sort(sorts[sort].by(store));
  const pick = (key: keyof typeof none, label: string, options: [string, string][]) => (
    <label className="min-w-0"><span className="mb-2 block text-sm text-muted-foreground">{label}</span>
      <Select value={f[key]} onChange={(e) => { setF({ ...f, [key]: e.target.value }); setLimit(16); }}><option value="">Any</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
    </label>
  );
  const same = (xs: string[]) => xs.map((x): [string, string] => [x, x]);
  return (
    <Section title="Browse every album">
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {pick("genre", "Genre", same(genres.filter((g) => albums.some((a) => a.genres.includes(g)))))}
        {pick("language", "Language", same(languages))}
        {pick("region", "From", [["India", "India"], ["International", "Elsewhere"]])}
        {pick("decade", "Decade", [2020, 2010, 2000, 1990, 1970].map((d): [string, string] => [String(d), `${d}s`]))}
        <label className="min-w-0"><span className="mb-2 block text-sm text-muted-foreground">Sort by</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)}>{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select>
        </label>
      </div>
      <p className="mb-6 text-sm text-muted-foreground" aria-live="polite">{list.length === 1 ? "1 album" : `${list.length} albums`}</p>
      {list.length ? <AlbumGrid albums={list.slice(0, limit)} /> : <Empty title="No album fits all of those" action={<Button variant="secondary" onClick={() => setF(none)}>Clear filters</Button>} />}
      {list.length > limit && <div className="pt-12 text-center"><Button variant="secondary" onClick={() => setLimit(limit + 16)}>Show more</Button></div>}
    </Section>
  );
}
