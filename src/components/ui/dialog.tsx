"use client";

import * as React from "react";
import { X } from "@/components/ui/icons";
import { Dialog as D } from "radix-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;

/** A centred panel on desktop and a bottom sheet on phones. */
export function DialogContent({ title, description, className, children, ...props }:
  Omit<React.ComponentProps<typeof D.Content>, "title"> & { title: string; description?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 animate-fade bg-background/80" />
      <D.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] animate-rise flex-col rounded-t-md border border-b-0 bg-background shadow-lg sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[86dvh] sm:w-full sm:max-w-xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md sm:border-b",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-4 px-4 pt-4 pb-2 sm:px-8 sm:pt-6">
          <div className="pt-2">
            <D.Title className="heading-4">{title}</D.Title>
            {description && <D.Description className="mt-2 text-muted-foreground">{description}</D.Description>}
          </div>
          <D.Close asChild><Button variant="ghost" size="icon" aria-label="Close" className="-mr-3"><X /></Button></D.Close>
        </header>
        {children}
      </D.Content>
    </D.Portal>
  );
}
export const DialogBody = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div className={cn("space-y-6 overflow-y-auto px-4 py-4 sm:px-8", className)} {...props} />
);
export const DialogFooter = ({ className, ...props }: React.ComponentProps<"div">) => (
  <footer className={cn("flex items-center justify-end gap-2 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-6", className)} {...props} />
);
