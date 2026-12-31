"use client";

import { Check } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { toast } from "@/lib/ui-store";
import type { Community, User } from "@/types";

/** Quiet in lists. `main` is for the page about that person or community, where it is the main action. */
export function FollowButton({ user, main }: { user: User; main?: boolean }) {
  const following = useStore().me.followingIds.includes(user.id);
  if (user.id === "me") return null;
  return (
    <Button variant={following ? "ghost" : main ? "default" : "secondary"} aria-pressed={following} aria-label={`${following ? "Unfollow" : "Follow"} ${user.name}`}
      onClick={() => { actions.toggleFollow(user.id); toast(following ? `Unfollowed ${user.name}` : `Following ${user.name}. Their posts are in your feed`); }}>
      {following ? <><Check />Following</> : "Follow"}
    </Button>
  );
}

export function JoinButton({ community, main }: { community: Community; main?: boolean }) {
  const joined = useStore().joined.includes(community.id);
  return (
    <Button variant={joined ? "ghost" : main ? "default" : "secondary"} aria-pressed={joined} aria-label={`${joined ? "Leave" : "Join"} ${community.name}`}
      onClick={() => { actions.toggleJoin(community.id); toast(joined ? `Left ${community.name}` : `Joined ${community.name}`); }}>
      {joined ? <><Check />Joined</> : "Join"}
    </Button>
  );
}
