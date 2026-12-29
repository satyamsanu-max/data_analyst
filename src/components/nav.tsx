"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  ListChecks,
  Heart,
  LogOut,
  Search,
  Settings,
  ChevronDown,
  TerminalSquare,
  Binary,
  Layers,
} from "lucide-react";
import { signOutAction } from "@/app/auth-actions";
import { Brand, ThemeButton } from "./brand";
import { FullScreenToggle } from "./full-screen";
import { SearchBar } from "./search-bar";

export type NavUser = { id: string; email: string; name: string | null };
const destinations = [
  { href: "/today", label: "Today", icon: CalendarCheck, owns: ["/today"] },
  {
    href: "/practice",
    label: "Practice",
    icon: ListChecks,
    owns: ["/practice", "/bank", "/question", "/companies", "/warmup", "/dsa"],
  },
  { href: "/library", label: "Library", icon: BookOpen, owns: ["/library"] },
  { href: "/progress", label: "Progress", icon: BarChart3, owns: ["/progress", "/patterns", "/review"] },
];

export function Navigation({
  user,
  activeTrack,
  focus,
}: {
  user: NavUser;
  activeTrack: string;
  focus: boolean;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const name = user.name || user.email.split("@")[0];
  const links = destinations.map((d) => (
    <Link
      key={d.href}
      href={d.href}
      aria-current={d.owns.some((p) => path === p || path.startsWith(p + "/")) ? "page" : undefined}
    >
      <d.icon className="size-5 lg:hidden" />
      {d.label}
    </Link>
  ));
  return (
    <>
      <header className="site-bar" data-chrome>
        <div className="wrap bar-inner">
          <Brand href="/today" />
          <nav className="primary-nav hidden lg:flex" aria-label="Main">
            {links}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <div className="mr-2 hidden max-w-[22vw] lg:block">
              <SearchBar />
            </div>
            <Link href="/search" aria-label="Search" className="icon-btn lg:!hidden">
              <Search className="size-5" />
            </Link>
            <ThemeButton />
            <div className="hidden lg:block">
              <FullScreenToggle initial={focus} place="bar" />
            </div>
            <div className="relative ml-1" ref={menu}>
              <button
                className="flex items-center gap-1.5 rounded-md"
                title="Account"
                aria-label="Account menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-sm font-semibold uppercase text-primary">
                  {name.slice(0, 1)}
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </button>
              {open && (
                <div className="user-popover" onClick={() => setOpen(false)}>
                  <div className="mb-1 border-b px-3 py-2.5">
                    <p className="truncate font-semibold">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Link href="/tracks">
                    <Layers />
                    {activeTrack}
                    <span className="ml-auto text-xs text-muted-foreground">Switch</span>
                  </Link>
                  <Link href="/warmup">
                    <TerminalSquare />
                    SQL warm-ups
                  </Link>
                  <Link href="/dsa">
                    <Binary />
                    DSA warm-ups
                  </Link>
                  <Link href="/settings">
                    <Settings />
                    Settings
                  </Link>
                  <Link href="/support">
                    <Heart />
                    Support and contact
                  </Link>
                  <form action={signOutAction} className="mt-1 border-t pt-1">
                    <button type="submit">
                      <LogOut />
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <nav className="mobile-tabs lg:hidden" aria-label="Mobile">
        {links}
      </nav>
    </>
  );
}
