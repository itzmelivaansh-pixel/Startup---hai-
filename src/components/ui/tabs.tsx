"use client";

import * as React from "react";
import { Tabs as T } from "radix-ui";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;
export const TabsList = ({ className, ...props }: React.ComponentProps<typeof T.List>) => (
  <T.List className={cn("no-scrollbar flex gap-6 overflow-x-auto border-b", className)} {...props} />
);
export const TabsTrigger = ({ className, ...props }: React.ComponentProps<typeof T.Trigger>) => (
  <T.Trigger
    className={cn("-mb-px shrink-0 border-b-2 border-transparent py-3 font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-offset-[-2px] data-[state=active]:border-primary data-[state=active]:text-foreground", className)}
    {...props}
  />
);
export const TabsContent = ({ className, ...props }: React.ComponentProps<typeof T.Content>) => (
  <T.Content className={cn("outline-none", className)} {...props} />
);
