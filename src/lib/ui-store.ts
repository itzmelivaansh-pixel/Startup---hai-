"use client";

import { useSyncExternalStore } from "react";
import type { ID, PostType } from "@/types";

/** Transient interface state: which dialog is open, and the current toast. */
export type Overlay =
  | { kind: "post"; type?: PostType; communityId?: ID; albumId?: ID; artistId?: ID }
  | { kind: "review"; albumId: ID }
  | { kind: "add-to-collection"; albumId: ID }
  | { kind: "collection"; albumId?: ID; editId?: ID }
  | { kind: "community" }
  | { kind: "edit-profile" };

interface UI { overlay: Overlay | null; toast: { id: number; text: string; href?: string; action?: string } | null }
let ui: UI = { overlay: null, toast: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<UI>) => { ui = { ...ui, ...patch }; listeners.forEach((l) => l()); };
const server = ui;

export const useUI = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => ui, () => server);

export const openOverlay = (overlay: Overlay) => set({ overlay });
export const closeOverlay = () => set({ overlay: null });

let timer: ReturnType<typeof setTimeout>;
export function toast(text: string, link?: { href: string; action: string }) {
  clearTimeout(timer);
  set({ toast: { id: Date.now(), text, ...link } });
  timer = setTimeout(() => set({ toast: null }), 4500);
}
