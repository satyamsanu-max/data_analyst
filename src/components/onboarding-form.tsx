"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, ChevronDown } from "lucide-react";
import { completeOnboardingAction } from "@/app/actions";
import { CATEGORY_ORDER, TRACK_CATEGORIES, TRACK_BLURB, type Track } from "@/data/types";
import { TopicPicker, type CategoryCount } from "./topic-picker";
import { TrackTiles } from "./track-tiles";
import { Button } from "./ui";
import { cn } from "@/lib/utils";

export function OnboardingForm({ counts, chosen }: { counts: CategoryCount[]; chosen?: Track }) {
  const router = useRouter();
  const available = (name: Track) =>
    (name === "Custom" ? CATEGORY_ORDER : TRACK_CATEGORIES[name]).filter((c) =>
      counts.some((x) => x.category === c && x.total > 0),
    );
  const [track, select] = useState<Track>(chosen ?? "Data Analyst");
  const [focus, topics] = useState<string[]>(track === "Custom" ? [] : available(track));
  const [minutes, time] = useState(90);
  const [error, report] = useState("");
  const [pending, start] = useTransition();
  function finish() {
    report("");
    start(async () => {
      try {
        const r = await completeOnboardingAction({ track, focusCategories: focus, dailyMinutes: minutes });
        if (r.ok) router.replace("/today");
        else report(r.error);
      } catch {
        report("Could not create your plan. Please try again.");
      }
    });
  }
  const custom = track === "Custom";
  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-[-.04em]">Set up your daily practice</h1>
      <p className="mt-2 text-[15px] text-muted-foreground">
        Pick a role and the time you have. You can change both later.
      </p>
      <div className="surface mt-7 space-y-7 p-5 sm:p-7">
        <div>
          <h2 className="mb-3 text-sm font-semibold">What are you preparing for?</h2>
          <TrackTiles
            value={track}
            disabled={pending}
            onChange={(t) => {
              select(t);
              topics(t === "Custom" ? [] : available(t));
            }}
          />
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{TRACK_BLURB[track]}</p>
        </div>
        <fieldset disabled={pending}>
          <legend className="mb-2 text-sm font-semibold">Daily time budget</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[90, 120, 150, 180].map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={m === minutes}
                onClick={() => time(m)}
                className={cn(
                  "h-11 rounded-lg border text-sm font-medium transition",
                  m === minutes ? "border-primary/70 bg-primary/10 text-primary" : "hover:bg-secondary",
                )}
              >
                {m} min
              </button>
            ))}
          </div>
        </fieldset>
        <details key={track} open={custom} className="group border-y py-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold">
            {custom ? "Choose topics" : "Customize topics"}
            <span className="ml-auto text-sm font-normal text-muted-foreground">{focus.length} selected</span>
            <ChevronDown size={16} className="group-open:rotate-180" />
          </summary>
          <div className="mt-4">
            <TopicPicker
              topics={available(track)}
              selected={focus}
              onChange={topics}
              counts={counts}
              presets={custom}
            />
          </div>
        </details>
        {error && (
          <p role="alert" className="text-sm text-hard">
            {error}
          </p>
        )}
        <Button size="lg" className="w-full" onClick={finish} disabled={pending || !focus.length}>
          <CalendarCheck size={17} />
          {pending ? "Building your session…" : "Start daily practice"}
        </Button>
      </div>
    </section>
  );
}
