"use client";

import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { toast } from "@/lib/ui-store";
import type { Community, User } from "@/types";

export function FollowButton({ user, size = "sm" }: { user: User; size?: "sm" | "default" }) {
  const following = useStore().me.followingIds.includes(user.id);
  if (user.id === "me") return null;
  return (
    <Button size={size} variant={following ? "outline" : "default"} aria-pressed={following} aria-label={`${following ? "Unfollow" : "Follow"} ${user.name}`}
      onClick={() => { actions.toggleFollow(user.id); toast(following ? `Unfollowed ${user.name}` : `Following ${user.name}. Their posts are in your feed`); }}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}

export function JoinButton({ community, size = "sm" }: { community: Community; size?: "sm" | "default" }) {
  const joined = useStore().joined.includes(community.id);
  return (
    <Button size={size} variant={joined ? "outline" : "default"} aria-pressed={joined} aria-label={`${joined ? "Leave" : "Join"} ${community.name}`}
      onClick={() => { actions.toggleJoin(community.id); toast(joined ? `Left ${community.name}` : `Joined ${community.name}`); }}>
      {joined ? "Joined" : "Join"}
    </Button>
  );
}
