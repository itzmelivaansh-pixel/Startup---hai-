import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** The one main action in a view. */
        default: "bg-primary text-primary-foreground hover:bg-foreground",
        secondary: "bg-card text-foreground hover:bg-border",
        ghost: "text-muted-foreground hover:bg-card hover:text-foreground",
        destructive: "bg-card text-destructive hover:bg-border",
      },
      /** 44px everywhere, 48px for a page's opening action. */
      size: { default: "h-11 px-3", lg: "h-12 px-4", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({ className, variant, size, asChild, type, ...props }:
  React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" type={asChild ? undefined : (type ?? "button")} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
