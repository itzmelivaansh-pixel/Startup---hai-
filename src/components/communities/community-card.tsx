"use client";

import Link from "next/link";
import type { Community } from "@/types";
import { ArtistImage } from "@/components/music/artwork";
import { JoinButton } from "@/components/shared/follow-button";
import { getCommunityArtists, memberCount } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cn, plural } from "@/lib/utils";

/** The community's name in its own script, beside artists people talk about there. An uploaded photo replaces both. */
export function CommunityCover({ community, photos = 1, className }: { community: Community; photos?: number; className?: string }) {
  const artists = getCommunityArtists(community).slice(0, photos);
  // Lettering fills the space left of the photos, whatever its length.
  const fit = 100 / Math.max(3, [...community.script].length);
  return (
    <div className={cn("relative flex aspect-[2/1] w-full overflow-hidden rounded-md bg-card [container-type:size]", className)}>
      {community.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- member's data URL
        <img src={community.cover} alt="" className="size-full object-cover" />
      ) : (
        <>
          <span aria-hidden className="flex min-w-0 flex-1 items-end overflow-hidden p-[6cqh] [container-type:inline-size]">
            <span className="leading-tight font-bold whitespace-nowrap" style={{ fontSize: `min(${1.2 * fit}cqi, 4rem)` }}>{community.script}</span>
          </span>
          {artists.map((a, i) => <ArtistImage key={a.id} artist={a} className={cn("h-full w-auto shrink-0 rounded-none", i > 0 && "max-md:hidden")} />)}
        </>
      )}
    </div>
  );
}

/** A square stand-in for lists. */
export function CommunityThumb({ community, className }: { community: Community; className?: string }) {
  const [artist] = getCommunityArtists(community);
  const box = cn("size-14 shrink-0 rounded-md", className);
  if (community.cover) {
    // eslint-disable-next-line @next/next/no-img-element -- member's data URL
    return <img src={community.cover} alt="" className={cn("object-cover", box)} />;
  }
  return artist ? <ArtistImage artist={artist} size={250} className={box} />
    : <span aria-hidden className={cn("grid place-items-center bg-border text-xl font-bold", box)}>{[...community.script][0]}</span>;
}

export const Members = ({ community }: { community: Community }) => <span className="text-sm text-muted-foreground">{plural(memberCount(useStore(), community), "member")}</span>;

export const CommunityGrid = ({ communities }: { communities: Community[] }) => (
  <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3">{communities.map((c) => <CommunityCard key={c.id} community={c} />)}</div>
);

export function CommunityCard({ community }: { community: Community }) {
  return (
    <div className="flex min-w-0 flex-col">
      <Link href={`/communities/${community.id}`} className="group block">
        <CommunityCover community={community} />
        <p className="heading-5 mt-4 line-clamp-2 group-hover:text-primary">{community.name}</p>
      </Link>
      <p className="mt-2 line-clamp-2 text-muted-foreground">{community.description}</p>
      <div className="mt-auto flex items-center justify-between pt-4"><Members community={community} /><JoinButton community={community} /></div>
    </div>
  );
}

export function CommunityLine({ community }: { community: Community }) {
  return (
    <div className="flex items-center gap-4">
      <Link href={`/communities/${community.id}`} className="group flex min-w-0 flex-1 items-center gap-4">
        <CommunityThumb community={community} />
        <span className="min-w-0"><span className="line-clamp-2 font-semibold group-hover:text-primary">{community.name}</span><Members community={community} /></span>
      </Link>
      <JoinButton community={community} />
    </div>
  );
}
