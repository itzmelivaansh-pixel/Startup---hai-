import Link from "next/link";
import type { User } from "@/types";
import { cn, hash } from "@/lib/utils";

const tones = ["#6d2a3f", "#24565a", "#7a4a16", "#33487a", "#4f3a72", "#3f5a2c", "#74402c"];

export function Avatar({ user, className, link = true }: { user: User; className?: string; link?: boolean }) {
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  const inner = user.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element -- data URL from the member's own upload
    <img src={user.avatar} alt="" className="size-full object-cover" />
  ) : (
    <span className="grid size-full place-items-center font-bold text-white/90 [container-type:size]" style={{ background: tones[hash(user.id) % tones.length] }}>
      <span className="text-[40cqh] leading-none">{initials}</span>
    </span>
  );
  const box = cn("block size-10 shrink-0 overflow-hidden rounded-full", className);
  return link ? (
    <Link href={`/profile/${user.username}`} aria-label={`${user.name}'s profile`} className={box}>{inner}</Link>
  ) : (
    <span aria-hidden className={box}>{inner}</span>
  );
}
