"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

/**
 * The app-wide search input.
 *
 * Kept deliberately dumb — it navigates to /search, which does the work on the
 * server. That keeps results shareable and back-button-able, and avoids
 * shipping the whole bank to the browser just to filter it.
 */
export function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const params = useSearchParams();
  // Only the search page's own query. Question banks use ?q= for their filter.
  const query = usePathname() === "/search" ? (params.get("q") ?? "") : "";
  // Keyed, so a search started elsewhere on the page shows up in the box.
  return <SearchBox key={query} initial={query} autoFocus={autoFocus} />;
}

function SearchBox({ initial, autoFocus }: { initial: string; autoFocus: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (q.length < 2) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search LYFF…"
        aria-label="Search questions and concepts"
        className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-base lg:h-9 lg:text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </form>
  );
}
