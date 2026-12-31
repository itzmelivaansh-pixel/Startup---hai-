import type { NextRequest } from "next/server";
import { albums } from "@/data/albums";
import { artists } from "@/data/artists";
import { normalise, pickMatch, type ArtResult } from "@/lib/artwork-match";

/**
 * Finds official artwork through public catalogue APIs. Accepts only ids from
 * our own catalogue, so it cannot be used as an open proxy.
 *   /api/artwork?album=blonde    /api/artwork?artist=radiohead
 */
const WEEK = 60 * 60 * 24 * 7;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "album-art-lookup/0.1" }, next: { revalidate: WEEK }, signal: AbortSignal.timeout(6000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type DeezerAlbums = { data?: { title: string; link?: string; cover_xl?: string; artist?: { name: string } }[] };
type DeezerArtist = { name: string; link: string; picture_xl?: string; nb_fan?: number };
type DeezerArtists = { data?: DeezerArtist[] };
type ItunesAlbums = { results?: { collectionName?: string; artistName?: string; artworkUrl100?: string; collectionViewUrl?: string }[] };

async function albumArt(title: string, artist: string, titleOnly: boolean): Promise<ArtResult | null> {
  const q = encodeURIComponent(titleOnly ? title : `${artist} ${title}`);
  const deezer = await getJson<DeezerAlbums>(`https://api.deezer.com/search/album?limit=15&q=${q}`);
  const d = pickMatch(
    (deezer?.data ?? []).map((x) => ({ title: x.title, artist: x.artist?.name ?? "", src: x.cover_xl ?? "", link: x.link ?? "" })),
    title, artist, titleOnly,
  );
  if (d) return { src: d.src, link: d.link, source: "Deezer" };

  const itunes = await getJson<ItunesAlbums>(`https://itunes.apple.com/search?entity=album&country=IN&limit=15&term=${q}`);
  const i = pickMatch(
    (itunes?.results ?? []).map((x) => ({
      title: x.collectionName ?? "", artist: x.artistName ?? "", link: x.collectionViewUrl ?? "",
      src: (x.artworkUrl100 ?? "").replace("100x100", "1000x1000"),
    })),
    title, artist, titleOnly,
  );
  return i ? { src: i.src, link: i.link, source: "Apple Music" } : archiveArt(title, artist);
}

/* MusicBrainz allows one request a second, so these wait their turn. */
let turn: Promise<unknown> = Promise.resolve();
const oneASecond = <T,>(job: () => Promise<T>): Promise<T> => {
  const result = turn.then(job);
  turn = result.then(() => new Promise((r) => setTimeout(r, 1100)));
  return result;
};

type Releases = { "release-groups"?: { id: string; title: string; "artist-credit"?: { name: string }[] }[] };

/** Covers for albums the stores do not list in this country. */
async function archiveArt(title: string, artist: string): Promise<ArtResult | null> {
  const q = encodeURIComponent(`releasegroup:"${title}" AND artist:"${artist}"`);
  const url = `https://musicbrainz.org/ws/2/release-group?fmt=json&limit=10&query=${q}`;
  let found: Releases | null = null;
  for (let attempt = 0; attempt < 5 && !found; attempt++) found = await oneASecond(() => getJson<Releases>(url));
  const hit = pickMatch(
    (found?.["release-groups"] ?? []).map((x) => ({
      title: x.title, artist: x["artist-credit"]?.[0]?.name ?? "", link: `https://musicbrainz.org/release-group/${x.id}`,
      src: `https://coverartarchive.org/release-group/${x.id}/front-500`,
    })),
    title, artist,
  );
  if (!hit) return null;
  try {
    const res = await fetch(hit.src, { method: "HEAD", signal: AbortSignal.timeout(8000) });
    return res.ok ? { src: hit.src, link: hit.link, source: "Cover Art Archive" } : null;
  } catch {
    return null;
  }
}

/** Listings for acts whose name is shared with someone better known. */
const listings: Record<string, number> = { divine: 186634907 };

async function artistPhoto(id: string, name: string): Promise<ArtResult | null> {
  if (listings[id]) {
    const known = await getJson<DeezerArtist>(`https://api.deezer.com/artist/${listings[id]}`);
    return known?.picture_xl ? { src: known.picture_xl, link: known.link, source: "Deezer" } : null;
  }
  const res = await getJson<DeezerArtists>(`https://api.deezer.com/search/artist?limit=25&q=${encodeURIComponent(name)}`);
  // Deezer returns a grey silhouette with an empty hash when it has no photo.
  const [hit] = (res?.data ?? [])
    .filter((x) => normalise(x.name) === normalise(name) && x.picture_xl && !x.picture_xl.includes("/artist//"))
    .sort((a, b) => (b.nb_fan ?? 0) - (a.nb_fan ?? 0));
  return hit?.picture_xl ? { src: hit.picture_xl, link: hit.link, source: "Deezer" } : null;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const album = albums.find((a) => a.id === params.get("album"));
  const artist = artists.find((a) => a.id === (album?.artistId ?? params.get("artist")));
  if (!artist) return Response.json({ error: "Unknown album or artist id" }, { status: 400 });

  const result = album ? await albumArt(album.title, artist.name, !!album.artByTitle) : await artistPhoto(artist.id, artist.name);
  return Response.json(result, {
    headers: { "Cache-Control": result ? `public, max-age=${WEEK}` : "no-store" },
  });
}
