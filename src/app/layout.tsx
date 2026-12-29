import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { cookies } from "next/headers";
import "./globals.css";
import { FullScreenToggle } from "@/components/full-screen";
import { Navigation } from "@/components/nav";
import { TimeZone } from "@/components/time-zone";
import { Toaster } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { activeTrackFor } from "@/lib/plan-service";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "LYFF — Late Your Fate Forward",
  description:
    "One set of interview questions a day, picked for your role, your time and your weak spots.",
};

/**
 * The theme is stored in a cookie rather than localStorage so the server can
 * render the correct class on <html> directly. That removes both the
 * flash-of-wrong-theme AND the inline bootstrap script React warns about.
 */
/**
 * Signed out, the layout gets out of the way entirely: the landing page and the
 * auth screens have different shapes, so each renders its own frame rather than
 * sharing one that has to guess which it is wrapping.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [store, user] = await Promise.all([cookies(), getCurrentUser()]);
  const theme = store.get("theme")?.value === "light" ? "light" : "dark";

  const fullScreen = store.get("focus")?.value === "on";

  const activeTrack = user ? await activeTrackFor(user.id) : null;

  return (
    <html
      lang="en"
      className={cn(theme === "dark" && "dark")}
      data-track={activeTrack ?? undefined}
      data-focus={fullScreen ? "on" : undefined}
      suppressHydrationWarning
    >
      <body>
        {user ? (
          <div className="min-h-screen">
            <Navigation focus={fullScreen} user={user} activeTrack={activeTrack!} />
            <main className="min-w-0">
              <FullScreenToggle initial={fullScreen} place="page" />
              <div data-page className="wrap py-6 pb-24 sm:py-8 sm:pb-24 lg:pb-16">{children}</div>
            </main>
          </div>
        ) : (
          children
        )}
        <Toaster />
        <TimeZone />
      </body>
    </html>
  );
}
