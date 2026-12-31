"use client";

import { Heart, Trash2 } from "@/components/ui/icons";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { getComments, getUser, likeCount } from "@/lib/selectors";
import { actions, useStore } from "@/lib/store";
import { toast } from "@/lib/ui-store";
import { cn, timeAgo } from "@/lib/utils";

export function Comments({ targetId }: { targetId: string }) {
  const store = useStore();
  const [body, setBody] = useState("");
  const list = getComments(store, targetId);
  const send = () => {
    if (!body.trim()) return;
    if (actions.addComment(targetId, body.trim())) setBody("");
    else toast("Your browser's storage is full, so the comment was not saved");
  };
  return (
    <section id="comments" className="scroll-mt-24">
      <h2 className="heading-4">{list.length === 1 ? "1 comment" : `${list.length} comments`}</h2>
      <div className="mt-6 flex gap-4">
        <Avatar user={store.me} className="max-sm:hidden" />
        <div className="min-w-0 flex-1 space-y-3">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} aria-label="Write a comment" placeholder="Add to the conversation" className="min-h-24"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
          <div className="flex justify-end"><Button disabled={!body.trim()} onClick={send}>Comment</Button></div>
        </div>
      </div>
      <ul className="mt-8 space-y-8">
        {list.map((c) => {
          const author = getUser(store, c.authorId);
          const liked = !!store.likes[`comment:${c.id}`];
          return author && (
            <li key={c.id} className="flex gap-3 sm:gap-4">
              <Avatar user={author} />
              <div className="min-w-0 flex-1">
                <p><Link href={`/profile/${author.username}`} className="tap font-semibold hover:text-primary">{author.name}</Link> <span className="text-sm text-muted-foreground">{timeAgo(c.createdAt)}</span></p>
                <p className="measure mt-1 whitespace-pre-line [overflow-wrap:anywhere]">{c.body}</p>
              </div>
              <div className="-mt-2 flex items-start text-muted-foreground">
                {c.authorId === "me" && <button type="button" aria-label="Delete comment" onClick={() => { actions.deleteComment(c.id); toast("Comment deleted"); }} className="grid size-11 place-items-center rounded-md hover:bg-card hover:text-destructive"><Trash2 className="size-5" /></button>}
                <button type="button" aria-pressed={liked} aria-label={liked ? "Unlike comment" : "Like comment"} onClick={() => actions.toggleLike("comment", c.id)} className={cn("flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-sm hover:bg-card hover:text-foreground", liked && "text-primary")}><Heart weight={liked ? "fill" : "regular"} className="size-5" />{likeCount(store, "comment", c)}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
