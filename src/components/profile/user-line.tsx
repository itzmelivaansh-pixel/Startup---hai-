"use client";

import Link from "next/link";
import type { User } from "@/types";
import { Avatar } from "@/components/shared/avatar";
import { FollowButton } from "@/components/shared/follow-button";
import { getArtist, tasteMatch } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export function UserLine({ user }: { user: User }) {
  const { me } = useStore();
  const match = tasteMatch(me, user);
  const shared = match.sharedArtists.slice(0, 2).map((id) => getArtist(id)?.name).join(" and ");
  return (
    <div className="flex items-center gap-3">
      <Avatar user={user} className="size-11" />
      <div className="min-w-0 flex-1 leading-snug">
        <Link href={`/profile/${user.username}`} className="block truncate font-semibold hover:text-primary">{user.name}</Link>
        <p className="truncate text-sm text-muted-foreground">{user.id === "me" ? "You" : shared ? `Also likes ${shared}` : user.location}</p>
      </div>
      <FollowButton user={user} />
    </div>
  );
}
