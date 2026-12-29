"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { recordPracticeAttemptAction } from "@/app/actions";
import { dailySet, localDay, type CodeSummary } from "@/lib/judge/daily";
import type { CodeProblem } from "@/lib/judge/types";
import { outcomeForCorrect } from "@/lib/session";
import { CodePad } from "./code-pad";
import { useSolved } from "./dsa-home";
import { useMounted } from "./store";
import { StreakChip } from "./streak";

export function DsaProblem({
  problem,
  problems,
  account,
  questionId,
  sourceUrl,
  signedIn,
}: {
  problem: CodeProblem;
  problems: CodeSummary[];
  account: Record<string, number>;
  /** The bank question, so a signed-in solve counts there too. */
  questionId: string;
  sourceUrl: string;
  signedIn: boolean;
}) {
  const mounted = useMounted();
  const solved = useSolved(account);
  const day = mounted ? localDay() : 0;
  const today = mounted ? dailySet(problems, solved, day) : [];
  const place = today.findIndex((p) => p.slug === problem.slug);
  const open = (p: CodeSummary) => p.slug !== problem.slug && !(p.slug in solved);
  // Today's set first, then on down the full list from here.
  const here = problems.findIndex((p) => p.slug === problem.slug);
  const next =
    (place >= 0 ? today.find((p) => p.slug !== problem.slug && solved[p.slug] !== day) : undefined) ??
    [...problems.slice(here + 1), ...problems.slice(0, here)].find(open);

  const recorded = useRef(problem.slug in account);
  const [saveError, setSaveError] = useState(false);

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          href="/dsa"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft size={16} />
          DSA warm-ups
          {place >= 0 && (
            <span className="hidden sm:inline">
              · today {place + 1} of {today.length}
            </span>
          )}
        </Link>
        <StreakChip />
      </div>
      <CodePad
        problem={problem}
        sourceUrl={sourceUrl}
        onSolved={(code, helped) => {
          if (!signedIn || recorded.current) return;
          recorded.current = true;
          setSaveError(false);
          const failed = () => {
            recorded.current = false;
            setSaveError(true);
          };
          recordPracticeAttemptAction(questionId, outcomeForCorrect(helped), {
            verified: true,
            submission: code,
          }).then((r) => r.ok || failed(), failed);
        }}
        after={
          <Link className="cta" href={next ? `/dsa/${next.slug}` : "/dsa"}>
            {next ? "Next question" : "Back to all questions"}
          </Link>
        }
      />
      {saveError && (
        <p role="alert" className="mt-4 text-sm text-hard">
          Solved, but it could not be saved to your account. Submit again to retry.
        </p>
      )}
    </>
  );
}
