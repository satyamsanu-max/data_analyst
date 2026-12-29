"use client";

import { Check } from "lucide-react";
import { TRACKS, type Track } from "@/data/types";
import { cn } from "@/lib/utils";
import { TrackIcon } from "./track-icon";

/** The five things you can prepare for, all in view, one tap to choose. */
export function TrackTiles({
  value,
  onChange,
  disabled,
}: {
  value: Track;
  onChange: (t: Track) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3" role="group" aria-label="Tracks">
      {TRACKS.map((t) => {
        const on = t === value;
        return (
          <button
            key={t}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => onChange(t)}
            className={cn(
              "relative flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border p-2 text-center transition-colors sm:gap-3",
              on ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-card hover:border-primary/50",
            )}
          >
            {on && (
              <span className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3" strokeWidth={3} aria-hidden />
              </span>
            )}
            <TrackIcon track={t} />
            <span className="text-[13px] font-medium leading-tight">{t}</span>
          </button>
        );
      })}
    </div>
  );
}
