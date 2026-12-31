"use client";

import { useSyncExternalStore } from "react";
import type { Collection, Comment, Community, ID, Post, User } from "@/types";
import { demoUser } from "@/data/users";
import { uid } from "@/lib/utils";

/**
 * Prototype persistence. Everything a member does lives in one object in
 * localStorage. To move to Supabase, keep the function names in `actions`
 * and replace their bodies: no component touches storage directly.
 */
export interface State {
  session: "none" | "demo" | "member";
  me: User;
  posts: Post[];
  comments: Comment[];
  collections: Collection[];
  communities: Community[];
  deleted: ID[];
  /** Keys look like "post:p1", "comment:c1", "collection:col1". */
  likes: Record<string, true>;
  reposts: Record<ID, true>;
  bookmarks: ID[];
  joined: ID[];
  ratings: Record<ID, number>;
  /** Key is `${rankingId}:${albumId}`. */
  votes: Record<string, 1 | -1>;
  hidden: ID[];
  muted: ID[];
  readNotifications: ID[];
  settings: { defaultFeed: "for-you" | "following" };
}

const KEY = "side-a:v1";

const blankUser: User = {
  id: "me", username: "", name: "", bio: "", location: "", genres: [], artistIds: [],
  favouriteIds: [], topIds: [], followerCount: 0, followingIds: [],
};

const initial: State = {
  session: "none", me: blankUser, posts: [], comments: [], collections: [], communities: [], deleted: [],
  likes: {}, reposts: {}, bookmarks: [], joined: [], ratings: {}, votes: {}, hidden: [], muted: [],
  readNotifications: [], settings: { defaultFeed: "for-you" },
};

let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    state = initial;
  }
}

/** Returns false when the browser refuses the write, usually because storage is full. */
function set(patch: Partial<State> | ((s: State) => Partial<State>)): boolean {
  const previous = state;
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  let ok = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    state = previous;
    ok = false;
  }
  listeners.forEach((l) => l());
  return ok;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    state = initial;
    load();
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

const noop = () => () => {};

export function useStore(): State {
  return useSyncExternalStore(subscribe, () => (load(), state), () => initial);
}

/** False during server render and hydration, true afterwards. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

const toggle = (list: ID[], id: ID) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
function toggleKey(map: Record<string, true>, key: string) {
  const next = { ...map };
  if (next[key]) delete next[key];
  else next[key] = true;
  return next;
}
const now = () => new Date().toISOString();
const setMe = (patch: Partial<User>) => set((s) => ({ me: { ...s.me, ...patch } }));

export const actions = {
  signInDemo: () =>
    set({ ...initial, session: "demo", me: demoUser, joined: ["indian-hip-hop", "rock-and-metal"], ratings: { blonde: 5, "in-rainbows": 4.5, nayaab: 5, damn: 4 }, bookmarks: ["p3"] }),
  register: (me: Partial<User>, joined: ID[]) =>
    set({ ...initial, session: "member", me: { ...blankUser, ...me }, joined }),
  signOut: () => set(initial),

  updateProfile: setMe,
  updateSettings: (patch: Partial<State["settings"]>) => set((s) => ({ settings: { ...s.settings, ...patch } })),

  toggleLike: (kind: "post" | "comment" | "collection", id: ID) => set((s) => ({ likes: toggleKey(s.likes, `${kind}:${id}`) })),
  toggleRepost: (id: ID) => set((s) => ({ reposts: toggleKey(s.reposts, id) })),
  toggleBookmark: (id: ID) => set((s) => ({ bookmarks: toggle(s.bookmarks, id) })),
  toggleFollow: (id: ID) => set((s) => ({ me: { ...s.me, followingIds: toggle(s.me.followingIds, id) } })),
  toggleJoin: (id: ID) => set((s) => ({ joined: toggle(s.joined, id) })),
  toggleFavourite: (id: ID) => set((s) => ({ me: { ...s.me, favouriteIds: toggle(s.me.favouriteIds, id) } })),
  toggleFavouriteArtist: (id: ID) => set((s) => ({ me: { ...s.me, artistIds: toggle(s.me.artistIds, id) } })),
  toggleMute: (id: ID) => set((s) => ({ muted: toggle(s.muted, id) })),
  hidePost: (id: ID) => set((s) => ({ hidden: [...s.hidden, id] })),

  createPost(input: Omit<Post, "id" | "authorId" | "createdAt" | "likes" | "reposts">) {
    const id = uid("post");
    return set((s) => ({ posts: [{ ...input, id, authorId: "me", createdAt: now(), likes: 0, reposts: 0 }, ...s.posts] })) ? id : null;
  },
  deletePost: (id: ID) =>
    set((s) => ({ posts: s.posts.filter((p) => p.id !== id), deleted: [...s.deleted, id] })),

  rate: (albumId: ID, rating: number) =>
    set((s) => {
      const ratings = { ...s.ratings };
      if (rating > 0) ratings[albumId] = rating;
      else delete ratings[albumId];
      return { ratings, posts: s.posts.map((p) => (p.type === "review" && p.albumId === albumId && rating > 0 ? { ...p, rating } : p)) };
    }),
  /** One review per member per album: a second submission replaces the first. */
  saveReview: (albumId: ID, rating: number, body: string, existingId?: ID) =>
    set((s) => ({
      ratings: { ...s.ratings, [albumId]: rating },
      deleted: existingId ? [...s.deleted, existingId] : s.deleted,
      posts: [
        { id: uid("review"), authorId: "me", type: "review", albumId, rating, body, createdAt: now(), likes: 0, reposts: 0 },
        ...s.posts.filter((p) => p.id !== existingId),
      ],
    })),

  addComment: (targetId: ID, body: string) =>
    set((s) => ({ comments: [...s.comments, { id: uid("comment"), targetId, authorId: "me", body, createdAt: now(), likes: 0 }] })),
  deleteComment: (id: ID) => set((s) => ({ comments: s.comments.filter((c) => c.id !== id) })),

  createCollection(input: Pick<Collection, "title" | "description" | "visibility" | "cover" | "albumIds">) {
    const id = uid("collection");
    return set((s) => ({ collections: [{ ...input, id, ownerId: "me", createdAt: now(), likes: 0 }, ...s.collections] })) ? id : null;
  },
  /** Seed collections are copied into local state the first time they are edited. */
  updateCollection: (current: Collection, patch: Partial<Collection>) =>
    set((s) => ({
      collections: s.collections.some((c) => c.id === current.id)
        ? s.collections.map((c) => (c.id === current.id ? { ...c, ...patch } : c))
        : [{ ...current, ...patch }, ...s.collections],
    })),
  deleteCollection: (id: ID) =>
    set((s) => ({ collections: s.collections.filter((c) => c.id !== id), deleted: [...s.deleted, id] })),

  createCommunity: (input: Community) =>
    set((s) => ({ communities: [input, ...s.communities], joined: [...s.joined, input.id] })),

  vote: (key: string, value: 1 | -1) =>
    set((s) => {
      const votes = { ...s.votes };
      if (votes[key] === value) delete votes[key];
      else votes[key] = value;
      return { votes };
    }),

  markRead: (ids: ID[]) => set((s) => ({ readNotifications: [...new Set([...s.readNotifications, ...ids])] })),
  exportData: () => JSON.stringify(state, null, 2),
};
