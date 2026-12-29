"use client";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStreak } from "./store";

/** The number on its own, for a header or a results bar. */
export function StreakChip({ className }: { className?: string }) {
  const { current } = useStreak();
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums", className)}
      title="Correct submissions in a row"
    >
      <Flame size={17} className={current ? "fill-primary text-primary" : "text-muted-foreground"} />
      {current}
      <span className="font-normal text-muted-foreground">in a row</span>
    </span>
  );
}

export function StreakCard() {
  const { current, best } = useStreak();
  return (
    <section className="surface p-5" aria-label="Your streak">
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full",
            current ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground",
          )}
        >
          <Flame size={28} className={cn(current > 0 && "fill-current")} />
        </span>
        <div>
          <p className="text-[28px] font-semibold leading-none tabular-nums tracking-tight">{current}</p>
          <p className="mt-1.5 text-sm text-muted-foreground">right in a row</p>
        </div>
        <p className="ml-auto self-start whitespace-nowrap text-[13px] text-muted-foreground">
          Best <span className="font-semibold tabular-nums text-foreground">{best}</span>
        </p>
      </div>
      <p className="mt-4 border-t pt-3 text-[13px] leading-5 text-muted-foreground">
        Submit a right answer and it goes up. Submit a wrong one and it goes back to 0. Run is always free.
      </p>
    </section>
  );
}
