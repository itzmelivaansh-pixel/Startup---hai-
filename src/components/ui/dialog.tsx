"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Dialog as D } from "radix-ui";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;

/** A centred panel on desktop and a bottom sheet on phones. */
export function DialogContent({ title, description, className, children, ...props }:
  Omit<React.ComponentProps<typeof D.Content>, "title"> & { title: string; description?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <D.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-lg border-t bg-popover sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[86dvh] sm:w-[36rem] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg sm:border",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div>
            <D.Title className="type-head text-xl">{title}</D.Title>
            {description && <D.Description className="text-muted-foreground">{description}</D.Description>}
          </div>
          <D.Close aria-label="Close" className="-mr-2 grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="size-5" /></D.Close>
        </header>
        {children}
      </D.Content>
    </D.Portal>
  );
}
export const DialogBody = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div className={cn("space-y-5 overflow-y-auto px-5 py-5", className)} {...props} />
);
export const DialogFooter = ({ className, ...props }: React.ComponentProps<"div">) => (
  <footer className={cn("flex items-center justify-end gap-2 border-t px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]", className)} {...props} />
);
