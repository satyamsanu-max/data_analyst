import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type RowState = "done" | "started" | "none";

/** One line in any list of questions or concepts: status, title, one detail line. */
export function QuestionRow({
  href,
  title,
  detail,
  state,
  stateLabel,
  children,
}: {
  href: string;
  title: string;
  detail?: React.ReactNode;
  state: RowState;
  stateLabel: string;
  /** Badges at the right-hand end. */
  children?: React.ReactNode;
}) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent">
      <span
        title={stateLabel}
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border",
          state === "done" && "border-easy/40 bg-easy/15 text-easy",
          state === "none" && "border-muted-foreground/40",
            state === "started" && "border-medium/60 bg-medium/15",
        )}
      >
        {state === "done" && <Check className="size-3" />}
        <span className="sr-only">{stateLabel}</span>
      </span>
      <span className="min-w-0 flex-1">
        {/* Two lines on a phone: one line cut most titles in half. */}
        <span className="line-clamp-2 text-[15px] font-medium sm:line-clamp-1">{title}</span>
        {detail && <span className="mt-1 block truncate text-[13px] text-muted-foreground">{detail}</span>}
      </span>
      {children}
    </Link>
  );
}
