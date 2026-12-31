"use client";

import Link from "next/link";
import type { Community } from "@/types";
import { JoinButton } from "@/components/shared/follow-button";
import { memberCount } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cn, plural } from "@/lib/utils";

/** Covers are lettering in the community's own script, unless a photo was uploaded. */
export function CommunityCover({ community, className }: { community: Community; className?: string }) {
  return (
    <div className={cn("relative aspect-[2/1] w-full overflow-hidden rounded-sm [container-type:size]", className)} style={{ background: community.tone }}>
      {community.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- member's data URL
        <img src={community.cover} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden className="absolute inset-x-[5cqw] bottom-[6cqh] text-[min(16.5cqw,54cqh)] leading-[1.15] font-extrabold whitespace-nowrap text-white/90 [font-stretch:90%]">{community.script}</span>
      )}
    </div>
  );
}

export function CommunityCard({ community }: { community: Community }) {
  return (
    <div className="min-w-0">
      <Link href={`/communities/${community.id}`} className="group block">
        <CommunityCover community={community} />
        <p className="mt-3 truncate text-lg font-semibold group-hover:text-primary">{community.name}</p>
      </Link>
      <p className="mt-0.5 line-clamp-2 min-h-12 text-muted-foreground">{community.description}</p>
      <div className="mt-3 flex items-center justify-between"><Members community={community} /><JoinButton community={community} /></div>
    </div>
  );
}
export const Members = ({ community }: { community: Community }) => <span className="text-sm text-muted-foreground">{plural(memberCount(useStore(), community), "member")}</span>;

export function CommunityLine({ community }: { community: Community }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/communities/${community.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <CommunityCover community={community} className="aspect-square size-11 shrink-0" />
        <span className="min-w-0"><span className="block truncate font-semibold group-hover:text-primary">{community.name}</span><Members community={community} /></span>
      </Link>
      <JoinButton community={community} />
    </div>
  );
}
