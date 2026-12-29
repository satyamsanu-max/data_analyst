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
