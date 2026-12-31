"use client";

import * as React from "react";
import { DropdownMenu as M } from "radix-ui";
import { cn } from "@/lib/utils";

export const DropdownMenu = M.Root;
export const DropdownMenuTrigger = M.Trigger;
export const DropdownMenuContent = ({ className, ...props }: React.ComponentProps<typeof M.Content>) => (
  <M.Portal>
    <M.Content sideOffset={6} align="end" className={cn("z-50 min-w-48 rounded-md border bg-popover p-1 shadow-xl shadow-black/50", className)} {...props} />
  </M.Portal>
);
export const DropdownMenuItem = ({ className, ...props }: React.ComponentProps<typeof M.Item>) => (
  <M.Item className={cn("flex cursor-pointer items-center gap-2.5 rounded-sm px-3 py-2 outline-none data-[highlighted]:bg-secondary [&_svg]:size-4 [&_svg]:text-muted-foreground", className)} {...props} />
);
