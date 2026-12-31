"use client";

import Link from "next/link";
import { AddToCollectionDialog, CollectionDialog } from "@/components/collections/collection-dialogs";
import { CommunityDialog } from "@/components/communities/community-dialog";
import { PostDialog } from "@/components/feed/post-dialog";
import { ReviewDialog } from "@/components/feed/review-dialog";
import { EditProfileDialog } from "@/components/profile/edit-profile-dialog";
import { Dialog } from "@/components/ui/dialog";
import { closeOverlay, useUI } from "@/lib/ui-store";

/** Every dialog in the app is mounted here, opened with `openOverlay`. */
export function Overlays() {
  const { overlay, toast } = useUI();
  return (
    <>
      <Dialog open={!!overlay} onOpenChange={(open) => { if (!open) closeOverlay(); }}>
        {overlay?.kind === "post" && <PostDialog preset={overlay} />}
        {overlay?.kind === "review" && <ReviewDialog albumId={overlay.albumId} />}
        {overlay?.kind === "add-to-collection" && <AddToCollectionDialog albumId={overlay.albumId} />}
        {overlay?.kind === "collection" && <CollectionDialog albumId={overlay.albumId} editId={overlay.editId} />}
        {overlay?.kind === "community" && <CommunityDialog />}
        {overlay?.kind === "edit-profile" && <EditProfileDialog />}
      </Dialog>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[60] flex justify-center md:bottom-8">
        {toast && (
          <div key={toast.id} className="pointer-events-auto flex items-center gap-4 rounded-md bg-foreground px-4 py-2.5 font-semibold text-background shadow-xl shadow-black/40" style={{ animation: "toast-in 180ms ease-out" }}>
            {toast.text}
            {toast.href && <Link href={toast.href} className="shrink-0 underline underline-offset-4">{toast.action}</Link>}
          </div>
        )}
      </div>
    </>
  );
}
