import Link from "next/link";
import { Binary, Database } from "lucide-react";
import { cn } from "@/lib/utils";

/** The two kinds of warm-up, side by side, so neither has to be hunted for. */
export function WarmupTabs({
  active,
  signedIn,
  children,
}: {
  active: "sql" | "dsa";
  signedIn: boolean;
  /** Sits at the far end, e.g. the streak. */
  children?: React.ReactNode;
}) {
  const tab = (on: boolean) =>
    cn(
      "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
      on ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
    );
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <nav aria-label="Warm-ups" className="flex gap-1">
        <Link
          href={signedIn ? "/warmup" : "/#practice"}
          aria-current={active === "sql" ? "page" : undefined}
          className={tab(active === "sql")}
        >
          <Database size={16} />
          SQL
        </Link>
        <Link
          href="/dsa"
          aria-current={active === "dsa" ? "page" : undefined}
          className={tab(active === "dsa")}
        >
          <Binary size={16} />
          DSA
        </Link>
      </nav>
      {children}
    </div>
  );
}
