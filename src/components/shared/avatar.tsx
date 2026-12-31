"use client";

import Link from "next/link";
import type { User } from "@/types";
import { artAt } from "@/lib/artwork-match";
import { avatarAlbum } from "@/lib/selectors";
import { useArtwork } from "@/lib/use-artwork";
import { cn } from "@/lib/utils";

/** The member's photo, or else the cover of a favourite album, or else their initials. */
export function Avatar({ user, className, link = true }: { user: User; className?: string; link?: boolean }) {
  const cover = useArtwork("album", user.avatar ? undefined : avatarAlbum(user));
  const src = user.avatar ?? (cover && artAt(cover.src, 250));
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  const inner = (
    <>
      <span className="grid size-full place-items-center font-semibold [container-type:size]"><span className="text-[40cqh] leading-none">{initials}</span></span>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- the member's own upload, or remote catalogue artwork
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" onError={(e) => { e.currentTarget.hidden = true; }} />
      )}
    </>
  );
  const box = cn("relative block size-11 shrink-0 overflow-hidden rounded-full bg-border", className);
  return link ? (
    <Link href={`/profile/${user.username}`} aria-label={`${user.name}'s profile`} className={cn(box, "hover:opacity-80")}>{inner}</Link>
  ) : (
    <span aria-hidden className={box}>{inner}</span>
  );
}
