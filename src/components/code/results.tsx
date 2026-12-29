"use client";
import { useState } from "react";
import { Check, CircleCheck, CloudOff, Terminal, TriangleAlert, X } from "lucide-react";
import { showValue } from "@/lib/judge/harness";
import type { CaseResult, CodeProblem, Verdict } from "@/lib/judge/types";
import { cn } from "@/lib/utils";

const short = (v: unknown) => {
  const s = showValue(v);
  return s.length > 280 ? s.slice(0, 280) + " … (" + s.length.toLocaleString("en-US") + " characters)" : s;
};

function Block({ label, children, tone }: { label: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-[13px] font-medium text-muted-foreground">{label}</p>
      <pre
        className={cn(
          "whitespace-pre-wrap break-words rounded-lg border bg-background px-3 py-2.5 font-mono text-[13px] leading-6",
          tone,
        )}
      >
        {children}
      </pre>
    </div>
  );
}

export function CaseInput({ problem, args }: { problem: CodeProblem; args: unknown[] }) {
  return problem.params
    .map(([name, type], i) => {
      const rows = args[i] as unknown[];
      // A map reads as a map only with its rows under each other.
      if (type === "char[][]" && rows.length > 1 && rows.length < 12)
        return `${name} = [\n${rows.map((r) => "  " + showValue(r)).join(",\n")}\n]`;
      return `${name} = ${short(rows)}`;
    })
    .join("\n");
}

function Details({ problem, index, result }: { problem: CodeProblem; index: number; result: CaseResult }) {
  const test = problem.tests[index];
  const passed = result.status === "passed";
  return (
    <div className="space-y-4">
      {result.status === "not-run" && (
        <p className="text-sm text-muted-foreground">
          Not reached, because an earlier test stopped the program.
        </p>
      )}
      {result.message && (
        <p className="break-words font-mono text-[13px] leading-6 text-hard">{result.message}</p>
      )}
      <Block label="Input">
        <CaseInput problem={problem} args={test.args} />
      </Block>
      <div className="grid gap-4 sm:grid-cols-2">
        {"got" in result && (
          <Block label="Your answer" tone={passed ? "border-easy/40" : "border-hard/40"}>
            {result.got === null && problem.returns !== "void"
              ? "nothing (did you return it?)"
              : short(result.got)}
          </Block>
        )}
        <Block label="Expected">{short(test.expected)}</Block>
      </div>
      {result.printed && <Block label="Printed by your code">{result.printed}</Block>}
    </div>
  );
}

export type Outcome = {
  mode: "run" | "submit";
  verdict: Verdict;
  /** What the submission did to the streak. */
  streak?: { before: number; after: number };
  /** Passed, but with the solution opened first. */
  helped?: boolean;
};

function streakLine({ streak, helped }: Outcome) {
  if (helped) return "You had the solution open, so this one doesn't add to your warm-up streak.";
  if (!streak) return null;
  if (streak.after > streak.before)
    return streak.after === 1 ? "Your warm-up streak starts at 1." : `That's ${streak.after} in a row.`;
  if (streak.after === 0 && streak.before > 0)
    return `Your warm-up streak of ${streak.before} is back to 0. Fix it and start a new one.`;
  if (streak.after === 0) return "Your warm-up streak stays at 0 until one passes.";
  return `Already counted, so your warm-up streak stays at ${streak.after}.`;
}

export function Results({
  problem,
  outcome,
  pending,
  backup = false,
  after,
}: {
  problem: CodeProblem;
  outcome?: Outcome;
  pending: boolean;
  /** Waiting on the slower service. */
  backup?: boolean;
  /** Shown beside a passed submission: where to go next. */
  after?: React.ReactNode;
}) {
  return (
    <section aria-live="polite" aria-label="Results" className="surface min-w-0 space-y-4 p-5">
      {outcome && !pending ? (
        <Shown problem={problem} outcome={outcome} after={after} />
      ) : (
        <>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Terminal size={16} />
            Results
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            {pending
              ? backup
                ? "The usual runner is busy, so a slower one has taken over. This can take up to 45 seconds."
                : "Compiling and running. This usually takes 2 to 10 seconds."
              : `Run tries your code on the examples and never touches your warm-up streak. Submit checks all ${problem.tests.length} tests.`}
          </p>
        </>
      )}
    </section>
  );
}

function Shown({
  problem,
  outcome,
  after,
}: {
  problem: CodeProblem;
  outcome: Outcome;
  after?: React.ReactNode;
}) {
  const v = outcome.verdict;
  const cases = v.kind === "ran" ? v.cases : [];
  const firstBad = cases.findIndex((c) => c.status !== "passed");
  const [open, setOpen] = useState(Math.max(firstBad, 0));

  if (v.kind === "offline")
    return (
      <div className="flex gap-3">
        <CloudOff size={18} className="mt-0.5 shrink-0 text-medium" />
        <div>
          <p className="font-medium">The code runner is busy</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {v.message} Your warm-up streak hasn&rsquo;t changed.
          </p>
        </div>
      </div>
    );
  if (v.kind === "build")
    return (
      <div className="space-y-3">
        <p className="flex items-center gap-2 font-medium text-hard">
          <TriangleAlert size={18} />
          Your code couldn&rsquo;t start
        </p>
        <pre className="overflow-x-auto rounded-lg border border-hard/30 bg-hard/5 p-3 font-mono text-[13px] leading-6">
          {v.message}
        </pre>
        <p className="text-[13px] text-muted-foreground">
          No tests ran, so your warm-up streak hasn&rsquo;t changed.
        </p>
      </div>
    );

  const all = v.passed === cases.length;
  const submitted = outcome.mode === "submit";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={cn("flex items-center gap-2 text-lg font-semibold", all ? "text-easy" : "text-hard")}>
            {all ? <CircleCheck size={20} /> : <X size={20} />}
            {all
              ? submitted
                ? `Correct. All ${cases.length} tests passed.`
                : "The examples pass. Ready to submit?"
              : `${v.passed} of ${cases.length} ${submitted ? "tests" : "examples"} passed`}
          </p>
          {submitted && <p className="mt-1 text-sm text-muted-foreground">{streakLine(outcome)}</p>}
        </div>
        {all && submitted && after}
      </div>
      {!(all && submitted) && (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tests">
            {cases.map((c, i) => {
              const Icon = c.status === "passed" ? Check : X;
              return (
                <button
                  type="button"
                  key={i}
                  aria-pressed={open === i}
                  aria-label={`Test ${i + 1}, ${c.status === "passed" ? "passed" : c.status === "not-run" ? "not reached" : "failed"}`}
                  onClick={() => setOpen(i)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] tabular-nums hover:border-foreground/40 aria-pressed:border-primary aria-pressed:bg-primary/10"
                >
                  {c.status !== "not-run" && (
                    <Icon size={14} className={c.status === "passed" ? "text-easy" : "text-hard"} />
                  )}
                  <span className={cn(c.status === "not-run" && "text-muted-foreground")}>{i + 1}</span>
                </button>
              );
            })}
          </div>
          <Details problem={problem} index={open} result={cases[open]} />
        </>
      )}
    </div>
  );
}
