import * as React from "react";
import { cn } from "@/lib/utils";

const base = "w-full rounded-md border border-muted-foreground/60 bg-card px-4 text-base placeholder:text-muted-foreground hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive";

export const Input = ({ className, ...props }: React.ComponentProps<"input">) => (
  <input data-slot="input" className={cn(base, "h-12", className)} {...props} />
);
export const Textarea = ({ className, ...props }: React.ComponentProps<"textarea">) => (
  <textarea data-slot="textarea" className={cn(base, "min-h-32 resize-y py-3", className)} {...props} />
);
export const Select = ({ className, ...props }: React.ComponentProps<"select">) => (
  <select data-slot="select" className={cn(base, "h-12 pr-2", className)} {...props} />
);

export function Field({ label, hint, error, children }: { label: string; hint?: React.ReactNode; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="block space-y-2">
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">{label}</span>
          {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
        </span>
        {children}
      </label>
      {error && <span role="alert" className="block text-sm text-destructive">{error}</span>}
    </div>
  );
}
