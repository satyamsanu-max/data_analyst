import { TRACK_BLURB, type Track } from "@/data/types";
import { Brand, ThemeButton } from "./brand";

export function AuthPage({ track, children }: { track?: Track; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="wrap flex h-16 items-center justify-between">
        <Brand />
        <ThemeButton />
      </header>
      <main className="wrap grid min-h-[calc(100svh-5rem)] items-center pb-10 pt-6 lg:grid-cols-2 lg:gap-12">
        <div className="auth-art hidden lg:flex">
          <div className="relative z-10">
            <p className="mb-3 text-sm font-semibold text-[#ffab73]">LYFF / Interview practice</p>
            <h2 className="max-w-[17ch] text-[40px] font-semibold leading-[1.1] tracking-[-.045em]">
              {track ?? "One practice session a day."}
            </h2>
            <p className="mt-4 max-w-sm text-base leading-7 text-white/80">
              {track
                ? TRACK_BLURB[track]
                : "Choose a role and a time budget. Your next set adapts to the questions you found difficult."}
            </p>
          </div>
        </div>
        <div className="flex min-w-0 justify-center">{children}</div>
      </main>
    </div>
  );
}
