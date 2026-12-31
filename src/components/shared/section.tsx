import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({ title, intro, action }: { title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0">
        <h1 className="heading-2 [overflow-wrap:anywhere] lg:heading-1">{title}</h1>
        {intro && <p className="measure mt-4 text-xl text-muted-foreground">{intro}</p>}
      </div>
      {action}
    </header>
  );
}

/** A titled block. Spacing between sections belongs to the parent: `stack` for a page, `Rail` for a side column. */
export function Section({ title, href, more = "See all", small, className, children }:
  { title: string; href?: string; more?: string; small?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <section className={className}>
      <div className={cn("flex items-baseline justify-between gap-4", small ? "mb-4" : "mb-6")}>
        <h2 className={small ? "heading-5" : "heading-4"}>{title}</h2>
        {href && <Link href={href} aria-label={`${more}: ${title}`} className="-my-3 flex min-h-11 min-w-11 shrink-0 items-center justify-end text-sm text-muted-foreground hover:text-primary">{more}</Link>}
      </div>
      {children}
    </section>
  );
}

export const Rail = ({ className, ...props }: React.ComponentProps<"aside">) => (
  <aside className={cn("flex min-w-0 flex-col gap-12", className)} {...props} />
);

export function Empty({ title, as: Title = "p", children, action }: { title: string; as?: "p" | "h1"; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-md bg-card px-6 py-16 text-center">
      <Title className="heading-5">{title}</Title>
      {children && <p className="mx-auto mt-2 max-w-md text-muted-foreground">{children}</p>}
      {action && <div className="mt-6 flex justify-center gap-2 [&_[data-slot=button]]:bg-border [&_[data-slot=button]]:text-foreground [&_[data-slot=button]]:hover:bg-foreground [&_[data-slot=button]]:hover:text-background">{action}</div>}
    </div>
  );
}

export function NotFoundView({ what, href, back }: { what: string; href: string; back: string }) {
  return (
    <Empty as="h1" title={`This ${what} is not here`} action={<Link href={href} className="flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-primary">{back}</Link>}>
      It may have been deleted, or it only exists in the browser where it was made.
    </Empty>
  );
}

export function Chip({ active, className, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button type="button" aria-pressed={active}
      className={cn("h-11 shrink-0 rounded-md px-4 whitespace-nowrap", active ? "bg-foreground font-semibold text-background" : "bg-card text-muted-foreground hover:bg-border hover:text-foreground", className)} {...props} />
  );
}
