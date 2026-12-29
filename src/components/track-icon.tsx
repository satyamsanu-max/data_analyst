import {
  BarChart3,
  Brain,
  ClipboardList,
  Lightbulb,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "Data Analyst": BarChart3,
  "Data Science": Brain,
  "Product Management": Lightbulb,
  "Business Analyst": ClipboardList,
  Custom: SlidersHorizontal,
};

/** A track's mark, in that track's own colour wherever it appears. The rest of the app is one
 * colour, so these are what tell five tracks apart at a glance. */
export function TrackIcon({ track, className }: { track: string; className?: string }) {
  const Icon = ICONS[track] ?? SlidersHorizontal;
  return (
    <span
      data-track={track}
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--track)/0.12)] text-[hsl(var(--track))]",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
