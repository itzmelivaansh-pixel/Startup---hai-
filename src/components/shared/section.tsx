import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({ title, intro, action }: { title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
      <div>
        <h1 className="type-wide text-3xl sm:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-[60ch] text-lg text-muted-foreground">{intro}</p>}
      </div>
      {action}
    </header>
  );
}

export function Section({ title, href, more = "See all", className, children }:
  { title: string; href?: string; more?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("py-6", className)}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="type-head text-xl">{title}</h2>
        {href && <Link href={href} className="shrink-0 text-muted-foreground hover:text-primary">{more}</Link>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-input px-6 py-12 text-center">
      <p className="type-head text-lg">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-[46ch] text-muted-foreground">{children}</p>}
      {action && <div className="mt-5 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function NotFoundView({ what, href, back }: { what: string; href: string; back: string }) {
  return (
    <div className="py-16">
      <Empty title={`This ${what} is not here`} action={<Link href={href} className="font-semibold underline underline-offset-4 hover:text-primary">{back}</Link>}>
        It may have been deleted, or it only exists in the browser where it was made.
      </Empty>
    </div>
  );
}

export function Chip({ active, className, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button type="button" aria-pressed={active}
      className={cn("h-9 shrink-0 rounded-md border px-3 transition-colors", active ? "border-foreground bg-foreground font-semibold text-background" : "border-input text-muted-foreground hover:border-muted-foreground hover:text-foreground", className)} {...props} />
  );
}
