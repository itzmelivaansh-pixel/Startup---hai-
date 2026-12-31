"use client";

import { Bell, Compass, House, Layers, ListOrdered, PenLine, Search, Settings, UserRound, UsersRound } from "@/components/ui/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Overlays } from "@/components/layout/overlays";
import { SearchBar } from "@/components/layout/search-bar";
import { Wordmark } from "@/components/layout/wordmark";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { unreadCount } from "@/lib/selectors";
import { useHydrated, useStore } from "@/lib/store";
import { openOverlay } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", icon: House, mobile: true },
  { href: "/explore", label: "Explore", icon: Compass, mobile: true },
  { href: "/communities", label: "Communities", short: "Community", icon: UsersRound, mobile: true },
  { href: "/collections", label: "Collections", icon: Layers },
  { href: "/rankings", label: "Rankings", icon: ListOrdered },
  { href: "/notifications", label: "Notifications", short: "Alerts", icon: Bell, mobile: true },
  { href: "/profile", label: "Profile", icon: UserRound, mobile: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const store = useStore();
  const hydrated = useHydrated();
  const pathname = usePathname();
  const router = useRouter();
  const signedOut = hydrated && store.session === "none";

  useEffect(() => { if (signedOut) router.replace("/onboarding"); }, [signedOut, router]);

  if (!hydrated || signedOut) {
    return <div className="grid min-h-dvh place-items-center"><Wordmark className="text-3xl" /></div>;
  }

  const unread = unreadCount(store);
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/profile") return pathname === "/profile" || pathname === `/profile/${store.me.username}`;
    if (href === "/explore") return /^\/(explore|albums|artists)/.test(pathname);
    return pathname.startsWith(href);
  };
  const badge = (className: string) => unread > 0 && (
    <span className={cn("grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground", className)}>{unread}<span className="sr-only"> unread</span></span>
  );

  return (
    <>
      <a href="#main" className="sr-only z-50 bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col overflow-y-auto py-6 md:flex lg:w-60">
        <Link href="/" className="flex min-h-11 items-center justify-center px-3 lg:justify-start lg:px-8"><Wordmark className="hidden lg:inline-flex" /><Wordmark className="text-xl lg:hidden [&>span:first-child]:hidden" /></Link>
        <nav aria-label="Main" className="mt-8 flex flex-1 flex-col gap-1 px-4">
          {nav.map(({ href, label, icon: Icon }) => {
            const on = isActive(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined} title={label}
                className={cn("relative flex h-12 shrink-0 items-center justify-center gap-4 rounded-md lg:justify-start lg:px-4", on ? "font-semibold text-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground")}>
                <Icon weight={on ? "fill" : "regular"} className={cn("size-5 shrink-0", on && "text-primary")} />
                <span className="sr-only lg:not-sr-only">{label}</span>
                {label === "Notifications" && badge("absolute top-1 right-0 lg:right-auto lg:left-6")}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 pt-6">
          <Button variant="secondary" className="w-full max-lg:px-0" size="lg" onClick={() => openOverlay({ kind: "post" })} aria-label="Write a post"><PenLine /><span className="hidden lg:inline">Write a post</span></Button>
        </div>
      </aside>

      <div className="md:pl-20 lg:pl-(--width-60)">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-background px-4 md:h-20 md:px-8 lg:px-12">
          <Link href="/" className="flex min-h-11 items-center md:hidden"><Wordmark className="text-xl" /></Link>
          <div className="hidden flex-1 md:block"><SearchBar /></div>
          <Link href="/explore?focus=1" aria-label="Search" className="-mr-3 grid size-11 place-items-center md:hidden"><Search className="size-6" /></Link>
          <Link href={`/profile/${store.me.username}`} className="hidden min-h-11 items-center gap-3 hover:text-primary md:flex"><Avatar user={store.me} link={false} /><span className="font-semibold max-lg:sr-only">{store.me.name}</span></Link>
        </header>
        <main id="main" className="mx-auto max-w-page px-4 pt-8 pb-32 md:px-8 md:pt-10 lg:px-12">{children}</main>
      </div>

      {/^\/($|explore|communities|profile)/.test(pathname) && <button type="button" onClick={() => openOverlay({ kind: "post" })} aria-label="Write a post"
        className="fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm hover:bg-foreground md:hidden"><PenLine className="size-6" /></button>}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        {nav.filter((n) => n.mobile).map(({ href, label, short, icon: Icon }) => {
          const on = isActive(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("relative flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-xs", on ? "font-semibold text-foreground" : "text-muted-foreground")}>
              <Icon weight={on ? "fill" : "regular"} className={cn("size-6", on && "text-primary")} />{short ?? label}
              {label === "Notifications" && badge("absolute top-1 left-1/2 ml-1")}
            </Link>
          );
        })}
      </nav>
      <Overlays />
    </>
  );
}
