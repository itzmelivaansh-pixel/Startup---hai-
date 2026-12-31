"use client";

import * as React from "react";
import { DropdownMenu as M } from "radix-ui";
import { cn } from "@/lib/utils";

export const DropdownMenu = M.Root;
export const DropdownMenuTrigger = M.Trigger;
export const DropdownMenuContent = ({ className, ...props }: React.ComponentProps<typeof M.Content>) => (
  <M.Portal>
    <M.Content sideOffset={4} align="end" className={cn("z-50 animate-fade rounded-md bg-card p-1 shadow-sm", className)} {...props} />
  </M.Portal>
);
export const DropdownMenuItem = ({ className, ...props }: React.ComponentProps<typeof M.Item>) => (
  <M.Item className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-md pr-6 pl-3 outline-none data-[highlighted]:bg-border [&_svg]:size-5 [&_svg]:text-muted-foreground", className)} {...props} />
);
