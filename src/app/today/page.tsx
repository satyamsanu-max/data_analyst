import Link from "next/link";
import { Flame } from "lucide-react";
import { getOrCreateTodayPlan, previousQuestionIds } from "@/lib/plan-service";
import { toTaskCards } from "@/lib/serialize";
import { currentStreak } from "@/lib/stats";
import { SessionView } from "@/components/session-view";
import { RegenerateButton } from "@/components/regenerate-button";
import { EmptyState, LinkButton } from "@/components/ui";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await requireUserPage("/today");
  const [plan, streak] = await Promise.all([getOrCreateTodayPlan(user.id), currentStreak(user.id)]);
  const cards = toTaskCards(plan, await previousQuestionIds(user.id, plan));
  const finished = cards.filter((c) => c.status === "done").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-.035em]">Today’s session</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <Link
              href="/tracks"
              className="underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current"
            >
              {plan.track}
            </Link>
            <span aria-hidden>·</span>
            <Link
              href="/settings"
              className="underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current"
            >
              {plan.targetMinutes} min a day
            </Link>
            {streak.current > 0 && (
              <span className="flex items-center gap-1 text-medium">
                <Flame className="size-3.5" />
                {streak.current}-day streak
              </span>
            )}
          </p>
        </div>
        {cards.length > 0 && finished < cards.length && <RegenerateButton finished={finished} />}
      </div>

      {streak.lastActive === null && cards.length > 0 && <HowItWorks />}

      {cards.length === 0 ? (
        <EmptyState
          title="No questions for today"
          body="You’ve reached the end of your selected topics."
          action={<LinkButton href="/settings">Choose more topics</LinkButton>}
        />
      ) : (
        <SessionView tasks={cards} />
      )}
    </div>
  );
}

/** One line, shown until the first answer is saved and then never again. */
function HowItWorks() {
  const steps = [
    ["Answer", "in your own words. Rough is fine."],
    ["Compare", "with the full answer."],
    ["Say how it went.", "Solved ones never come back."],
  ];
  return (
    <ol
      aria-label="How it works"
      className="grid gap-x-6 gap-y-2 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm sm:grid-cols-3"
    >
      {steps.map(([title, body], i) => (
        <li key={title} className="flex items-baseline gap-2.5">
          <span className="font-semibold tabular-nums text-primary">{i + 1}</span>
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">{title}</span> {body}
          </span>
        </li>
      ))}
    </ol>
  );
}
