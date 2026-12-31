"use client";

import { Heart, Trash2 } from "lucide-react";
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
    <section id="comments" className="scroll-mt-24 py-6">
      <h2 className="type-head text-xl">{list.length === 1 ? "1 comment" : `${list.length} comments`}</h2>
      <div className="mt-4 flex gap-3">
        <Avatar user={store.me} className="max-sm:hidden" />
        <div className="flex-1 space-y-2">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} aria-label="Write a comment" placeholder="Add to the conversation" className="min-h-20"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
          <div className="flex justify-end"><Button size="sm" disabled={!body.trim()} onClick={send}>Comment</Button></div>
        </div>
      </div>
      <ul className="mt-2">
        {list.map((c) => {
          const author = getUser(store, c.authorId);
          const liked = !!store.likes[`comment:${c.id}`];
          return author && (
            <li key={c.id} className="flex gap-3 border-b py-4 last:border-0">
              <Avatar user={author} className="size-9" />
              <div className="min-w-0 flex-1">
                <p><Link href={`/profile/${author.username}`} className="font-semibold hover:text-primary">{author.name}</Link> <span className="text-sm text-muted-foreground">{timeAgo(c.createdAt)}</span></p>
                <p className="mt-0.5 max-w-[68ch] whitespace-pre-line [overflow-wrap:anywhere]">{c.body}</p>
              </div>
              <div className="flex items-start gap-1 text-muted-foreground">
                {c.authorId === "me" && <button type="button" aria-label="Delete comment" onClick={() => { actions.deleteComment(c.id); toast("Comment deleted"); }} className="grid size-8 place-items-center hover:text-destructive"><Trash2 className="size-4" /></button>}
                <button type="button" aria-pressed={liked} aria-label={liked ? "Unlike comment" : "Like comment"} onClick={() => actions.toggleLike("comment", c.id)} className={cn("flex h-8 items-center gap-1.5 px-1 text-sm hover:text-foreground", liked && "text-primary")}><Heart className={cn("size-4", liked && "fill-current")} />{likeCount(store, "comment", c)}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
