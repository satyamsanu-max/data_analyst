"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Brand, ThemeButton } from "./brand";

/** Pages of their own, given a marker so the menu can treat them like the #links. */
const PAGES: Record<string, string> = { support: "#support", dsa: "#dsa" };

export function PublicHeader({ demo = false }: { demo?: boolean }) {
  const [hash, setHash] = useState("");
  const [show, setShow] = useState(false);
  useEffect(() => {
    const change = () => {
      setHash(PAGES[location.pathname.split("/")[1]] ?? location.hash);
      setShow(false);
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const items = [
    ["SQL warm-ups", "/#practice"],
    ["DSA warm-ups", "/dsa"],
    ["Study plans", "/#plans"],
    ["Bookmarks", "/#saved"],
    ...(!demo
      ? [["Support", "/support"]]
      : []),
  ];
  const links = items.map(([label, url]) => (
    <a
      href={url}
      key={url}
      onClick={() => setShow(false)}
      aria-current={
        (
          hash.startsWith("#plan-")
            ? url.endsWith("plans")
            : hash === "#plans" || hash === "#saved" || hash === "#support" || hash === "#dsa"
              ? url.endsWith(hash.slice(1))
              : label === "SQL warm-ups" && (hash === "#practice" || hash.startsWith("#sql-"))
        )
          ? "page"
          : undefined
      }
    >
      {label}
    </a>
  ));
  return (
    <header className="site-bar">
      <div className="wrap bar-inner">
        <Brand />
        <nav className="primary-nav hidden lg:flex" aria-label="Main">
          {links}
        </nav>
        <div className="ml-auto flex items-center gap-1 whitespace-nowrap sm:gap-3">
          <span className="hidden sm:contents">
            <ThemeButton />
          </span>
          {!demo && (
            <>
              <a
                href="/signin"
                className="hidden min-[360px]:inline-flex px-2 py-2 text-sm font-medium hover:text-primary sm:px-3"
              >
                Sign in
              </a>
              <a
                href="/signup"
                className="rounded-lg bg-primary px-2.5 py-2 text-[13px] sm:text-sm font-semibold text-primary-foreground transition hover:brightness-110 sm:px-4"
              >
                Get started
              </a>
            </>
          )}
          {demo && (
            <a href="/#plan-0" className="cta">
              Start learning
            </a>
          )}
          <button
            className="icon-btn lg:hidden"
            aria-label="Menu"
            aria-expanded={show}
            onClick={() => setShow(!show)}
          >
            {show ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {show && (
        <nav
          aria-label="Mobile"
          className="grid gap-1 border-t bg-card p-3 text-sm font-medium lg:hidden [&>a]:rounded-md [&>a]:p-3 [&>a]:hover:bg-secondary"
        >
          {links}
          {!demo && (
            <a href="/signin" className="min-[360px]:hidden">
              Sign in
            </a>
          )}
          <div className="flex items-center justify-between gap-3 px-3 text-muted-foreground sm:hidden">
            Appearance
            <ThemeButton />
          </div>
        </nav>
      )}
    </header>
  );
}
