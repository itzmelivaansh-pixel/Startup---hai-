"use client";

import { Heart, MessageCircle, Repeat2, UserPlus, UsersRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { Chip, Empty, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { getNotifications, getUser } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { cn, timeAgo } from "@/lib/utils";

const icons = { like: Heart, comment: MessageCircle, repost: Repeat2, follow: UserPlus, community: UsersRound };

export function NotificationsView() {
  const store = useStore();
  const [filter, setFilter] = useState("all");
  const all = getNotifications(store);
  const isUnread = (id: string) => !store.readNotifications.includes(id);
  const unread = all.filter((n) => isUnread(n.id));
  const list = filter === "unread" ? unread : filter === "all" ? all : all.filter((n) => (filter === "people" ? n.type !== "community" : n.type === "community"));
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Notifications" action={unread.length > 0 && <Button variant="outline" onClick={() => actions.markRead(all.map((n) => n.id))}>Mark all as read</Button>} />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
        {[["all", "All"], ["unread", `Unread ${unread.length}`], ["people", "People"], ["community", "Communities"]].map(([id, label]) => <Chip key={id} active={filter === id} onClick={() => setFilter(id)}>{label}</Chip>)}
      </div>
      {list.length ? (
        <ul className="border-t">
          {list.map((n) => {
            const actor = n.actorId ? getUser(store, n.actorId) : undefined;
            const Icon = icons[n.type];
            return (
              <li key={n.id} className="border-b">
                <Link href={n.href} onClick={() => actions.markRead([n.id])} className="flex items-center gap-4 py-4 hover:bg-card sm:px-3">
                  {actor ? <Avatar user={actor} link={false} className="size-11" /> : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary"><Icon className="size-5" /></span>}
                  <span className="min-w-0 flex-1"><span className={cn("block", isUnread(n.id) ? "font-semibold" : "text-muted-foreground")}>{actor?.name} {n.text}</span><span className="text-sm text-muted-foreground">{timeAgo(n.createdAt)}</span></span>
                  {actor && <Icon className="size-5 shrink-0 text-muted-foreground" />}
                  {isUnread(n.id) && <span className="size-2.5 shrink-0 rounded-full bg-primary"><span className="sr-only">Unread</span></span>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : <Empty title={filter === "unread" ? "You are all caught up" : "Nothing here yet"} />}
    </div>
  );
}
