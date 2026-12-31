"use client";

import * as React from "react";
import { Tabs as T } from "radix-ui";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;
export const TabsList = ({ className, ...props }: React.ComponentProps<typeof T.List>) => (
  <T.List className={cn("no-scrollbar -mx-4 flex gap-6 overflow-x-auto border-b px-4 md:mx-0 md:gap-8 md:px-0", className)} {...props} />
);
export const TabsTrigger = ({ className, ...props }: React.ComponentProps<typeof T.Trigger>) => (
  <T.Trigger
    className={cn("h-12 min-w-11 shrink-0 border-b-2 border-transparent font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-offset-[-2px] data-[state=active]:border-primary data-[state=active]:text-foreground", className)}
    {...props}
  />
);
export const TabsContent = ({ className, ...props }: React.ComponentProps<typeof T.Content>) => (
  <T.Content className={cn("outline-none", className)} {...props} />
);
