"use client";

import { Bookmark, EyeOff, Flag, Heart, Link2, MessageCircle, MoreHorizontal, Repeat2, Share, Trash2, VolumeX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Post } from "@/types";
import { postTypes } from "@/components/feed/post-meta";
import { AlbumArt } from "@/components/music/artwork";
import { Rating } from "@/components/music/rating";
import { Avatar } from "@/components/shared/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { commentCount, creditOf, getAlbum, getArtist, getCommunity, getUser, likeCount } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { toast } from "@/lib/ui-store";
import { cn, compact, timeAgo } from "@/lib/utils";

async function sharePost(id: string) {
  const url = `${location.origin}/post/${id}`;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ url });
    await navigator.clipboard.writeText(url);
    toast("Link copied");
  } catch (e) {
    if ((e as Error).name !== "AbortError") toast("Could not copy the link. Copy it from the address bar instead");
  }
}

export function PostCard({ post, reason, full }: { post: Post; reason?: string; full?: boolean }) {
  const store = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const author = getUser(store, post.authorId);
  const album = getAlbum(post.albumId);
  const artist = getArtist(post.artistId);
  const community = getCommunity(store, post.communityId);
  if (!author) return null;

  const { label, icon: TypeIcon } = postTypes[post.type];
  const liked = !!store.likes[`post:${post.id}`];
  const reposted = !!store.reposts[post.id];
  const saved = store.bookmarks.includes(post.id);
  const href = `/post/${post.id}`;
  const Title = full ? "h1" : "h3";
  const isReview = post.type === "review" && album;
  const act = "flex h-9 items-center gap-1.5 rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4.5";

  return (
    <article className="border-b py-6">
      {reason && !full && <p className="mb-3 text-sm text-muted-foreground">{reason}</p>}
      <div className="flex items-center gap-3">
        <Avatar user={author} />
        <div className="min-w-0 flex-1 leading-snug">
          <Link href={`/profile/${author.username}`} className="font-semibold hover:text-primary">{author.name}</Link>
          <p className="truncate text-sm text-muted-foreground">
            {timeAgo(post.createdAt)}
            {community && <> in <Link href={`/communities/${community.id}`} className="text-foreground/85 hover:text-primary">{community.name}</Link></>}
          </p>
        </div>
        <span className={cn("hidden items-center gap-1.5 text-sm sm:flex", post.type === "hot-take" ? "text-primary" : "text-muted-foreground")}><TypeIcon className="size-4" />{label}</span>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Post options" className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => sharePost(post.id)}><Link2 />Copy link</DropdownMenuItem>
            {post.authorId === "me" ? (
              <DropdownMenuItem className="text-destructive [&_svg]:text-destructive" onSelect={() => { actions.deletePost(post.id); toast(`${label} deleted`); if (pathname === href) router.push("/"); }}><Trash2 />Delete</DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem onSelect={() => { actions.hidePost(post.id); toast("Post hidden"); if (pathname === href) router.push("/"); }}><EyeOff />Hide this post</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { actions.toggleMute(author.id); toast(`Muted ${author.name}. Undo this in Settings`); if (pathname === href) router.push("/"); }}><VolumeX />Mute @{author.username}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { actions.hidePost(post.id); toast("Reported and hidden. Reports are not reviewed in this prototype"); if (pathname === href) router.push("/"); }}><Flag />Report</DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className={cn("mt-4", isReview && "flex gap-4 sm:gap-5")}>
        {isReview && <Link href={`/albums/${album.id}`} aria-label={album.title} className="w-24 shrink-0 sm:w-36"><AlbumArt album={album} /></Link>}
        <div className="min-w-0 flex-1">
          {isReview ? (
            <>
              <Title className="type-head text-xl"><Link href={`/albums/${album.id}`} className="hover:text-primary">{album.title}</Link></Title>
              <p className="text-muted-foreground">{creditOf(album)}, {album.year}</p>
              <Rating value={post.rating ?? 0} className="mt-1.5" />
            </>
          ) : post.title && (
            <Title className={cn("type-head", full ? "text-2xl sm:text-3xl" : "text-xl")}>{full ? post.title : <Link href={href} className="hover:text-primary">{post.title}</Link>}</Title>
          )}
          <p className={cn("max-w-[68ch] whitespace-pre-line [overflow-wrap:anywhere]", post.title || isReview ? "mt-2" : "", full ? "text-lg leading-relaxed" : "", !post.title && !isReview && !full && "text-lg")}>{post.body}</p>
        </div>
      </div>

      {post.image && (
        <Link href={href} className="mt-4 block overflow-hidden rounded-md bg-deep">
          {/* eslint-disable-next-line @next/next/no-img-element -- may be a member's data URL */}
          <img src={post.image} alt={post.imageAlt || "Photo attached to this post"} className="mx-auto max-h-[34rem] w-full object-contain" />
        </Link>
      )}
      {!isReview && album && (
        <Link href={`/albums/${album.id}`} className="group mt-4 flex max-w-md items-center gap-3 rounded-md bg-card p-2 pr-4 hover:bg-secondary">
          <AlbumArt album={album} className="size-14 shrink-0" />
          <span className="min-w-0"><span className="block truncate font-semibold group-hover:text-primary">{album.title}</span><span className="block truncate text-sm text-muted-foreground">{creditOf(album)}, {album.year}</span></span>
        </Link>
      )}
      {!album && artist && <Link href={`/artists/${artist.id}`} className="mt-3 inline-block text-muted-foreground underline decoration-input underline-offset-4 hover:text-primary">About {artist.name}</Link>}

      <div className="mt-4 -ml-2 flex items-center gap-1 sm:gap-3">
        <button type="button" aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} onClick={() => actions.toggleLike("post", post.id)} className={cn(act, liked && "text-primary hover:text-primary")}>
          <Heart key={String(liked)} className={liked ? "animate-[pop_240ms_ease-out] fill-current" : ""} /><span className="tabular-nums">{compact(likeCount(store, "post", post))}</span>
        </button>
        <Link href={`${href}#comments`} aria-label="Comments" className={act}><MessageCircle /><span className="tabular-nums">{commentCount(store, post.id)}</span></Link>
        <button type="button" aria-pressed={reposted} aria-label={reposted ? "Undo repost" : "Repost"} onClick={() => { actions.toggleRepost(post.id); toast(reposted ? "Repost removed" : "Reposted to your profile"); }} className={cn(act, reposted && "text-primary hover:text-primary")}>
          <Repeat2 /><span className="tabular-nums">{compact(post.reposts + (reposted ? 1 : 0))}</span>
        </button>
        <span className="flex-1" />
        <button type="button" aria-pressed={saved} aria-label={saved ? "Remove bookmark" : "Bookmark"} onClick={() => { actions.toggleBookmark(post.id); toast(saved ? "Bookmark removed" : "Saved to your bookmarks"); }} className={cn(act, saved && "text-primary hover:text-primary")}><Bookmark className={saved ? "fill-current" : ""} /></button>
        <button type="button" aria-label="Share" onClick={() => sharePost(post.id)} className={act}><Share /></button>
      </div>
    </article>
  );
}
