/** Domain types. Field names map 1:1 onto planned Supabase tables. */
export type ID = string;
export type Region = "India" | "International";
export type AlbumKind = "Album" | "EP" | "Mixtape" | "Soundtrack" | "Single";

export interface Artist {
  id: ID;
  name: string;
  genres: string[];
  origin: string;
  region: Region;
  bio: string;
  relatedIds: ID[];
  communityId?: ID;
}

export interface Album {
  id: ID;
  title: string;
  artistId: ID;
  /** Full credit line when it differs from the main artist. */
  credit?: string;
  year: number;
  kind: AlbumKind;
  genres: string[];
  language: string;
  region: Region;
  tracks: string[];
  /** True when `tracks` is a selection rather than the full running order. */
  partial?: boolean;
  about: string;
  seedRating: number;
  seedCount: number;
  underground?: boolean;
  /** Soundtracks are credited inconsistently, so match artwork on title only. */
  artByTitle?: boolean;
}

export interface User {
  id: ID;
  username: string;
  name: string;
  avatar?: string;
  bio: string;
  location: string;
  genres: string[];
  artistIds: ID[];
  favouriteIds: ID[];
  topIds: ID[];
  followerCount: number;
  followingIds: ID[];
}

export type PostType = "discussion" | "review" | "recommendation" | "hot-take" | "question" | "image";

export interface Post {
  id: ID;
  authorId: ID;
  type: PostType;
  title?: string;
  body: string;
  albumId?: ID;
  artistId?: ID;
  communityId?: ID;
  image?: string;
  imageAlt?: string;
  rating?: number;
  createdAt: string;
  likes: number;
  reposts: number;
}

/** `targetId` is a post id or a collection id. */
export interface Comment {
  id: ID;
  targetId: ID;
  authorId: ID;
  body: string;
  createdAt: string;
  likes: number;
}

export interface Community {
  id: ID;
  name: string;
  /** Large lettering for the cover, set in the community's own script. */
  script: string;
  description: string;
  tone: string;
  cover?: string;
  genres: string[];
  memberCount: number;
  moderatorIds: ID[];
  rules: string[];
}

export interface Collection {
  id: ID;
  ownerId: ID;
  title: string;
  description: string;
  cover?: string;
  albumIds: ID[];
  visibility: "public" | "private";
  createdAt: string;
  likes: number;
}

export interface Notification {
  id: ID;
  type: "like" | "comment" | "follow" | "repost" | "community";
  actorId?: ID;
  text: string;
  href: string;
  createdAt: string;
}
