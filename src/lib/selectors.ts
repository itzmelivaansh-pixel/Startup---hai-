import type { Album, Collection, Community, ID, Post, User } from "@/types";
import type { State } from "@/lib/store";
import { albums } from "@/data/albums";
import { artists } from "@/data/artists";
import { collections } from "@/data/collections";
import { communities } from "@/data/communities";
import { demoNotifications, welcomeNotifications } from "@/data/notifications";
import { comments, posts } from "@/data/posts";
import { albumRankings, type AlbumRanking } from "@/data/rankings";
import { avatarAlbums, users } from "@/data/users";
import { hash } from "@/lib/utils";

const albumMap = new Map(albums.map((a) => [a.id, a]));
const artistMap = new Map(artists.map((a) => [a.id, a]));

export const getAlbum = (id?: ID) => (id ? albumMap.get(id) : undefined);
export const getArtist = (id?: ID) => (id ? artistMap.get(id) : undefined);
export const pickAlbums = (ids: ID[]) => ids.map((i) => albumMap.get(i)).filter((a): a is Album => !!a);
export const creditOf = (a: Album) => a.credit ?? getArtist(a.artistId)?.name ?? "";

export const getUser = (s: State, id: ID): User | undefined => (id === "me" ? s.me : users.find((u) => u.id === id));
export const getUserByName = (s: State, name: string) => (name === s.me.username ? s.me : users.find((u) => u.username === name));
export const avatarAlbum = (u: User): ID | undefined => avatarAlbums[u.username] ?? u.topIds[0];
export const allUsers = () => users;

export const getCommunities = (s: State): Community[] => [...s.communities, ...communities];
export const getCommunity = (s: State, id?: ID) => getCommunities(s).find((c) => c.id === id);
/** Artists who stand for a community: those who belong to it, then those who share its genres. */
export function getCommunityArtists(c: Community) {
  const home = artists.filter((a) => a.communityId === c.id);
  return [...home, ...artists.filter((a) => !home.includes(a) && a.genres.some((g) => c.genres.includes(g)))];
}
export const memberCount = (s: State, c: Community) => c.memberCount + (s.joined.includes(c.id) ? 1 : 0);

/** Seed content written by the demo account only exists for the demo account. */
const visibleSeed = (s: State, ownerId: ID) => ownerId !== "me" || s.session === "demo";

/** Every post, newest first, minus anything deleted, hidden or from a muted member. */
export function getPosts(s: State): Post[] {
  return [...s.posts, ...posts.filter((p) => visibleSeed(s, p.authorId))]
    .filter((p) => !s.deleted.includes(p.id) && !s.hidden.includes(p.id) && !s.muted.includes(p.authorId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const getPost = (s: State, id: ID) => getPosts(s).find((p) => p.id === id);
export const getReviews = (s: State, albumId?: ID) => getPosts(s).filter((p) => p.type === "review" && (!albumId || p.albumId === albumId));
export const getMyReview = (s: State, albumId: ID) => getReviews(s, albumId).find((r) => r.authorId === "me");

export const getComments = (s: State, targetId: ID) =>
  [...comments, ...s.comments].filter((c) => c.targetId === targetId && !s.muted.includes(c.authorId)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
export const commentCount = (s: State, targetId: ID) => getComments(s, targetId).length;

export const likeCount = (s: State, kind: "post" | "comment" | "collection", item: { id: ID; likes: number }) =>
  item.likes + (s.likes[`${kind}:${item.id}`] ? 1 : 0);

export function getCollections(s: State): Collection[] {
  const local = new Set(s.collections.map((c) => c.id));
  return [...s.collections, ...collections.filter((c) => !local.has(c.id) && visibleSeed(s, c.ownerId))]
    .filter((c) => !s.deleted.includes(c.id) && (c.visibility === "public" || c.ownerId === "me"));
}
export const getCollection = (s: State, id: ID) => getCollections(s).find((c) => c.id === id);

/** Community average, including this member's own rating. */
export function getRating(s: State, a: Album) {
  const mine = s.ratings[a.id];
  const count = a.seedCount + (mine ? 1 : 0);
  return { average: (a.seedRating * a.seedCount + (mine ?? 0)) / count, count };
}

/** Share of ratings at 1, 2, 3, 4 and 5, shaped around the album's average. */
export function getDistribution(a: Album): number[] {
  const raw = [1, 2, 3, 4, 5].map((n) => Math.exp(-((n - a.seedRating - 0.15) ** 2) / 0.9) + 0.02);
  const sum = raw.reduce((x, y) => x + y, 0);
  return raw.map((n) => n / sum);
}

export const isAboutAlbum = (p: Post, id: ID) => p.albumId === id;
export const isAboutArtist = (p: Post, id: ID) => p.artistId === id || getAlbum(p.albumId)?.artistId === id;

const heat = (s: State, p: Post) => {
  const hours = (Date.now() - new Date(p.createdAt).getTime()) / 3_600_000;
  return (likeCount(s, "post", p) + commentCount(s, p.id) * 12 + p.reposts * 3 + 5) / (hours + 6) ** 0.8;
};
export const trendingPosts = (s: State) => getPosts(s).filter((p) => p.type !== "review").sort((a, b) => heat(s, b) - heat(s, a));

/** Trending weighs recent posts about an album above its all-time rating. */
export function trendingAlbums(s: State): Album[] {
  const score = new Map<ID, number>();
  for (const p of getPosts(s)) {
    if (p.albumId) score.set(p.albumId, (score.get(p.albumId) ?? 0) + heat(s, p));
    else if (p.artistId) for (const a of albums) if (a.artistId === p.artistId) score.set(a.id, (score.get(a.id) ?? 0) + heat(s, p) / 3);
  }
  return [...albums].sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0));
}

export interface FeedItem { post: Post; reason?: string }

/** "For you": people and communities you chose, then anything that touches your taste. */
export function forYouFeed(s: State): FeedItem[] {
  const { me } = s;
  const favourites = new Set([...me.favouriteIds, ...me.topIds]);
  return getPosts(s)
    .map((post) => {
      const album = getAlbum(post.albumId);
      const artist = getArtist(post.artistId ?? album?.artistId);
      const community = getCommunity(s, post.communityId);
      let score = 0;
      let reason: string | undefined;
      const add = (n: number, why?: string) => { score += n; reason ??= why; };
      if (post.authorId === "me") add(4);
      if (me.followingIds.includes(post.authorId)) add(4);
      if (artist && me.artistIds.includes(artist.id)) add(4, `Because you like ${artist.name}`);
      if (album && favourites.has(album.id)) add(3, `${album.title} is in your favourites`);
      if (community && s.joined.includes(community.id)) add(3, `From ${community.name}, which you joined`);
      const genre = (album?.genres ?? community?.genres ?? []).find((g) => me.genres.includes(g));
      if (genre) add(2, `Because you like ${genre}`);
      const hours = (Date.now() - new Date(post.createdAt).getTime()) / 3_600_000;
      const mine = post.authorId === "me" || me.followingIds.includes(post.authorId);
      return { post, reason: mine ? undefined : reason, rank: (score + 1) / (hours + 8) ** 0.6 };
    })
    .sort((a, b) => b.rank - a.rank);
}
export const followingFeed = (s: State): FeedItem[] =>
  getPosts(s).filter((p) => p.authorId === "me" || s.me.followingIds.includes(p.authorId)).map((post) => ({ post }));

/** Taste match from 0 to 100, with the shared artists and albums behind it. */
export function tasteMatch(a: User, b: User) {
  const shared = (x: ID[], y: ID[]) => x.filter((i) => y.includes(i));
  const artistsOf = (u: User) => [...new Set([...u.artistIds, ...pickAlbums(u.favouriteIds).map((x) => x.artistId)])];
  const sharedArtists = shared(artistsOf(a), artistsOf(b));
  const sharedAlbums = shared(a.favouriteIds, b.favouriteIds);
  const sharedGenres = shared(a.genres, b.genres);
  const part = (n: number, x: number, y: number) => (Math.min(x, y) ? n / Math.min(x, y) : 0);
  const score =
    0.4 * part(sharedArtists.length, artistsOf(a).length, artistsOf(b).length) +
    0.35 * part(sharedAlbums.length, a.favouriteIds.length, b.favouriteIds.length) +
    0.25 * part(sharedGenres.length, a.genres.length, b.genres.length);
  return { score: Math.round(score * 100), sharedArtists, sharedAlbums, sharedGenres };
}
export const recommendedUsers = (s: State) =>
  users.filter((u) => !s.me.followingIds.includes(u.id) && !s.muted.includes(u.id))
    .sort((a, b) => tasteMatch(s.me, b).score - tasteMatch(s.me, a).score);

export function similarAlbums(album: Album): Album[] {
  const score = (b: Album) =>
    b.genres.filter((g) => album.genres.includes(g)).length * 3 +
    (b.language === album.language ? 1 : 0) + (b.region === album.region ? 1 : 0) +
    (getArtist(album.artistId)?.relatedIds.includes(b.artistId) ? 2 : 0) - Math.abs(b.year - album.year) / 40;
  return albums.filter((b) => b.id !== album.id && b.artistId !== album.artistId).sort((x, y) => score(y) - score(x));
}

export function rankAlbums(s: State, list: AlbumRanking, by: "votes" | "rating") {
  return albums.filter(list.match)
    .map((album) => {
      const key = `${list.id}:${album.id}`;
      const base = Math.round((album.seedRating - 3) ** 2 * 60) + (hash(key) % 9);
      return { album, key, votes: base + (s.votes[key] ?? 0), rating: getRating(s, album).average };
    })
    .sort((a, b) => (by === "votes" ? b.votes - a.votes || b.rating - a.rating : b.rating - a.rating || b.votes - a.votes));
}
export function mostDiscussedArtists(s: State) {
  const all = getPosts(s);
  return artists
    .map((artist) => {
      const about = all.filter((p) => isAboutArtist(p, artist.id));
      return { artist, posts: about.length, comments: about.reduce((n, p) => n + commentCount(s, p.id), 0) };
    })
    .filter((x) => x.posts).sort((a, b) => b.posts + b.comments - (a.posts + a.comments));
}

export const getNotifications = (s: State) => (s.session === "demo" ? demoNotifications : welcomeNotifications);
export const unreadCount = (s: State) => getNotifications(s).filter((n) => !s.readNotifications.includes(n.id)).length;

export function search(s: State, query: string) {
  const fold = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f.]/g, "");
  const q = fold(query.trim());
  const has = (...fields: (string | undefined)[]) => fields.some((f) => f && fold(f).includes(q));
  const first = <T,>(list: T[], name: (x: T) => string) =>
    [...list].sort((a, b) => Number(fold(name(b)).startsWith(q)) - Number(fold(name(a)).startsWith(q)));
  if (!q) return { artists: [], albums: [], tracks: [], users: [], communities: [], total: 0 };
  const r = {
    artists: first(artists.filter((a) => has(a.name, ...a.genres)), (a) => a.name),
    albums: first(albums.filter((a) => has(a.title, creditOf(a), getArtist(a.artistId)?.name, a.language, ...a.genres)), (a) => a.title),
    tracks: first(albums.flatMap((album) => album.tracks.filter((t) => has(t)).map((track) => ({ track, album }))), (t) => t.track),
    users: first(users.filter((u) => has(u.name, u.username, u.location)), (u) => u.name),
    communities: first(getCommunities(s).filter((c) => has(c.name, c.script, c.description)), (c) => c.name),
  };
  return { ...r, total: Object.values(r).reduce((n, l) => n + l.length, 0) };
}

export { albums, artists, albumRankings };
