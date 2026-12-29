"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "./ui";

/**
 * Full screen: only the question, with the sidebar and search bar put away.
 *
 * Hiding them is done in globals.css from `data-focus` on <html>, and the choice
 * lives in a cookie, so the server renders the right layout on the next visit
 * with no flash. The browser's own full screen is a bonus on top: it needs a
 * click, does not survive a reload, and some browsers refuse it.
 */
export function FullScreenToggle({ initial, place }: { initial: boolean; place: "bar" | "page" }) {
  const [on, setOn] = useState(initial);

  useEffect(() => {
    // Two of these are on the page, one to enter and one to leave.
    const sync = () => setOn(document.documentElement.dataset.focus === "on");
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);

  useEffect(() => {
    if (place !== "page" || !on) return;
    // Esc leaves the browser's full screen without telling the page which key
    // was pressed, so both routes out are watched.
    const left = () => !document.fullscreenElement && apply(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) apply(false);
    };
    document.addEventListener("fullscreenchange", left);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("fullscreenchange", left);
      document.removeEventListener("keydown", key);
    };
  }, [on, place]);

  if (place === "bar") {
    return (
      <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => apply(true)} title="Full screen" aria-label="Full screen">
        <Maximize2 className="size-4" />
      </Button>
    );
  }
  if (!on) return null;
  return (
    <div className="hidden justify-end px-4 pt-3 lg:flex">
      <Button variant="ghost" size="sm" onClick={() => apply(false)}>
        <Minimize2 className="size-4" />
        Exit full screen
        <kbd className="rounded border border-border px-1.5 text-[11px] text-muted-foreground">Esc</kbd>
      </Button>
    </div>
  );
}

const CHANGED = "lyff:full-screen";

function apply(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.focus = "on";
  else delete root.dataset.focus;
  document.cookie = `focus=${on ? "on" : ""}; path=/; max-age=${on ? 31536000 : 0}; samesite=lax`;
  window.dispatchEvent(new Event(CHANGED));
  if (on) root.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
