"use client";

import { useEffect, useState } from "react";
import type { ArtResult } from "@/lib/artwork-match";

const KEY = "side-a:artwork:2";
const MAX_AGE = 7 * 86_400_000;
type Entry = ArtResult & { at: number };

const memory = new Map<string, Entry | null>();
const pending = new Map<string, Promise<Entry | null>>();
let restored = false;

function restore() {
  if (restored) return;
  restored = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Entry>;
    for (const [k, v] of Object.entries(saved)) if (Date.now() - v.at < MAX_AGE) memory.set(k, v);
  } catch { /* A corrupt cache only costs a refetch. */ }
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...memory].filter(([, v]) => v))));
  } catch { /* Storage full: artwork is simply looked up again next time. */ }
}

/* At most four lookups at once, to stay well inside the providers' rate limits. */
let active = 0;
const queue: (() => void)[] = [];
const next = () => { if (active < 4 && queue.length) { active++; queue.shift()!(); } };

function lookup(key: string) {
  const running = pending.get(key);
  if (running) return running;
  const promise = new Promise<Entry | null>((resolve) => {
    queue.push(async () => {
      let entry: Entry | null = null;
      try {
        const res = await fetch(`/api/artwork?${key}`);
        const data = res.ok ? ((await res.json()) as ArtResult | null) : null;
        if (data) entry = { ...data, at: Date.now() };
      } catch { /* Offline: the labelled tile stays in place. */ }
      memory.set(key, entry);
      if (entry) persist();
      active--;
      next();
      resolve(entry);
    });
  });
  pending.set(key, promise);
  next();
  return promise;
}

export function useArtwork(kind: "album" | "artist", id: string | undefined) {
  const key = id ? `${kind}=${id}` : "";
  const [result, setResult] = useState<{ key: string; entry: Entry | null }>();
  useEffect(() => {
    if (!key) return;
    let live = true;
    restore();
    const known = memory.get(key);
    (known !== undefined ? Promise.resolve(known) : lookup(key)).then((entry) => { if (live) setResult({ key, entry }); });
    return () => { live = false; };
  }, [key]);
  return result?.key === key ? result.entry : undefined;
}
