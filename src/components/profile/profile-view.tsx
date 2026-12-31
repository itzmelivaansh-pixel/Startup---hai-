"use client";

import { MapPin, Pencil, Settings } from "@/components/ui/icons";
import Link from "next/link";
import { useState } from "react";
import type { User } from "@/types";
import { CollectionGrid } from "@/components/collections/collection-card";
import { PostCard } from "@/components/feed/post-card";
import { AlbumGrid, AlbumLine } from "@/components/music/album-card";
import { ArtistTile } from "@/components/music/artwork";
import { Rating } from "@/components/music/rating";
import { MusicalIdentity, TopFive } from "@/components/profile/musical-identity";
import { UserLine } from "@/components/profile/user-line";
import { Avatar } from "@/components/shared/avatar";
import { FollowButton } from "@/components/shared/follow-button";
import { Empty, NotFoundView, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { allUsers, getAlbum, getArtist, getCollections, getPost, getPosts, getUser, getUserByName, pickAlbums, tasteMatch } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";
import { cn, compact } from "@/lib/utils";

export function ProfileView({ username }: { username?: string }) {
  const store = useStore();
  const user = username ? getUserByName(store, username) : store.me;
  if (!user) return <NotFoundView what="profile" href="/explore#people" back="Find people" />;
  return <Profile key={user.id} user={user} />;
}

function Profile({ user }: { user: User }) {
  const store = useStore();
  const [people, setPeople] = useState<"followers" | "following" | null>(null);
  const mine = user.id === "me";
  const iFollow = store.me.followingIds.includes(user.id);
  const posts = getPosts(store).filter((p) => p.authorId === user.id);
  const reviews = posts.filter((p) => p.type === "review");
  const reposts = mine ? Object.keys(store.reposts).map((id) => getPost(store, id)).filter((p) => !!p) : [];
  const saved = store.bookmarks.map((id) => getPost(store, id)).filter((p) => !!p);
  const collections = getCollections(store).filter((c) => c.ownerId === user.id);
  const ratings = Object.entries(store.ratings);
  const favArtists = user.artistIds.map((id) => getArtist(id)).filter((a) => !!a);
  const following = user.followingIds.map((id) => getUser(store, id)).filter((u): u is User => !!u);
  const followers = [
    ...allUsers().filter((u) => u.followingIds.includes(user.id) || (mine && store.session === "demo" && ["tara", "ishaan", "karthik"].includes(u.id))),
    ...(iFollow ? [store.me] : []),
  ];
  const stat = "min-h-11 text-left text-sm text-muted-foreground [&>b]:type-wide [&>b]:block [&>b]:text-3xl [&>b]:tabular-nums [&>b]:text-foreground";

  return (
    <div className="stack">
      <div>
      <header className="flex flex-col gap-6 md:flex-row md:items-start md:gap-12">
        <Avatar user={user} link={false} className="size-24 text-3xl md:size-44" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0"><h1 className="heading-2 [overflow-wrap:anywhere] lg:heading-1">{user.name}</h1><p className="mt-3 text-muted-foreground">@{user.username}</p></div>
            {mine ? (
              <div className="flex gap-2"><Button variant="secondary" onClick={() => openOverlay({ kind: "edit-profile" })}><Pencil />Edit profile</Button><Button asChild variant="secondary" size="icon"><Link href="/settings" aria-label="Settings"><Settings /></Link></Button></div>
            ) : <FollowButton user={user} main />}
          </div>
          {user.bio && <p className="measure mt-6 text-xl">{user.bio}</p>}
          <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {user.location && <span className="flex items-center gap-2"><MapPin className="size-4" />{user.location}</span>}
            {user.genres.length > 0 && <span>Listens to {user.genres.slice(0, 4).join(", ")}</span>}
          </p>
          <div className="mt-8 flex gap-10">
            <button type="button" className={cn(stat, "hover:text-primary")} onClick={() => setPeople("followers")}><b>{compact(user.followerCount + (iFollow ? 1 : 0))}</b>followers</button>
            <button type="button" className={cn(stat, "hover:text-primary")} onClick={() => setPeople("following")}><b>{user.followingIds.length}</b>following</button>
            <span className={stat}><b>{reviews.length}</b>{reviews.length === 1 ? "review" : "reviews"}</span>
          </div>
        </div>
      </header>

      {!mine && <TasteMatch user={user} />}
      </div>

      <Section title={mine ? "My Musical Identity" : `${user.name.split(" ")[0]}'s Musical Identity`}>
        {user.favouriteIds.length || user.topIds.length ? (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <MusicalIdentity user={user} />
            <div className="min-w-0"><h3 className="heading-5 mb-6 ">Top five of all time</h3>{user.topIds.length ? <TopFive user={user} /> : <p className="text-muted-foreground">Not chosen yet.</p>}</div>
          </div>
        ) : <Empty title="No favourites yet" action={mine && <Button onClick={() => openOverlay({ kind: "edit-profile" })}>Choose your top five</Button>} />}
      </Section>

      <Tabs defaultValue="posts">
        <TabsList>
          <TabsTrigger value="posts">Posts</TabsTrigger><TabsTrigger value="reviews">Reviews</TabsTrigger><TabsTrigger value="favourites">Favourites</TabsTrigger><TabsTrigger value="collections">Collections</TabsTrigger>
          {mine && <TabsTrigger value="ratings">Ratings</TabsTrigger>}{mine && <TabsTrigger value="saved">Bookmarks</TabsTrigger>}
        </TabsList>
        <TabsContent value="posts" className="max-w-4xl">
          {[...posts, ...reposts].map((p) => <PostCard key={p.id} post={p} reason={reposts.includes(p) ? "You reposted this" : undefined} />)}
          {!posts.length && !reposts.length && <div className="pt-10"><Empty title="No posts yet" action={mine && <Button onClick={() => openOverlay({ kind: "post" })}>Write a post</Button>} /></div>}
        </TabsContent>
        <TabsContent value="reviews" className="max-w-4xl">
          {reviews.map((p) => <PostCard key={p.id} post={p} />)}
          {!reviews.length && <div className="pt-10"><Empty title="No reviews yet" action={mine && <Button onClick={() => openOverlay({ kind: "post", type: "review" })}>Review an album</Button>} /></div>}
        </TabsContent>
        <TabsContent value="favourites" className="stack pt-10">
          {favArtists.length > 0 && <Section title="Artists"><div className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6 md:gap-x-6">{favArtists.map((a) => <ArtistTile key={a.id} artist={a} />)}</div></Section>}
          <Section title="Albums">{user.favouriteIds.length ? <AlbumGrid albums={pickAlbums(user.favouriteIds)} /> : <Empty title="No favourite albums yet" />}</Section>
        </TabsContent>
        <TabsContent value="collections" className="pt-10">
          {collections.length ? <CollectionGrid collections={collections} /> : <Empty title="No collections yet" action={mine && <Button onClick={() => openOverlay({ kind: "collection" })}>New collection</Button>} />}
        </TabsContent>
        {mine && (
          <TabsContent value="ratings" className="max-w-2xl space-y-6 pt-10">
            <p className="text-muted-foreground">Only you can see this list. Your ratings count towards each album’s average.</p>
            {ratings.map(([id, n]) => { const a = getAlbum(id); return a && <AlbumLine key={id} album={a}><Rating mine value={n} /></AlbumLine>; })}
            {!ratings.length && <Empty title="No ratings yet" action={<Button asChild><Link href="/explore">Find an album to rate</Link></Button>} />}
          </TabsContent>
        )}
        {mine && <TabsContent value="saved" className="max-w-4xl">{saved.map((p) => <PostCard key={p.id} post={p} />)}{!saved.length && <div className="pt-10"><Empty title="No bookmarks yet">Use the bookmark button on any post to keep it here. Only you can see this list.</Empty></div>}</TabsContent>}
      </Tabs>

      <Dialog open={!!people} onOpenChange={() => setPeople(null)}>
        <DialogContent title={people === "followers" ? "Followers" : "Following"}>
          <DialogBody onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setPeople(null); }}>
            {(people === "followers" ? followers : following).map((u) => <UserLine key={u.id} user={u} />)}
            {!(people === "followers" ? followers : following).length && <p className="text-muted-foreground">Nobody yet.</p>}
            {people === "followers" && user.followerCount > followers.length && <p className="text-sm text-muted-foreground">Showing members with full profiles in this prototype.</p>}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TasteMatch({ user }: { user: User }) {
  const { me } = useStore();
  const m = tasteMatch(me, user);
  const shared = [...m.sharedArtists.map((id) => ({ id, href: `/artists/${id}`, name: getArtist(id)!.name })), ...m.sharedAlbums.map((id) => ({ id, href: `/albums/${id}`, name: getAlbum(id)!.title }))].slice(0, 6);
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2">
      <p className="heading-2 tabular-nums">{m.score}%</p>
      <p className="min-w-0 max-md:w-full md:flex-1"><span className="font-semibold">Taste match.</span>{" "}
        {shared.length ? <>You share {shared.map((x, i) => <span key={x.id}>{i > 0 && (i === shared.length - 1 ? " and " : ", ")}<Link href={x.href} className="underline underline-offset-4 hover:text-primary">{x.name}</Link></span>)}.</> : <span className="text-muted-foreground">Nothing in common yet, which could make this interesting.</span>}
      </p>
    </div>
  );
}
