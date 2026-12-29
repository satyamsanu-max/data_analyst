"use client";

import { lazy, Suspense, useEffect, useRef, useState, useTransition } from "react";
import { Check, Eye, Lightbulb } from "lucide-react";
import type { ActionResult } from "@/app/actions";
import type { InsertColumn } from "./sql-editor";
import { AnswerPanel, SchemaBrowser } from "./answer-panel";
import { Prose } from "./deep-dive/prose";
import { ExpectedOutput, MysqlNotes } from "./expected-output";
import { Button } from "./ui";
import { OUTCOME_LABELS, type Outcome } from "@/lib/mastery";
import { slugForQuestion } from "@/lib/judge/bank-ids";
import { outcomeForCorrect } from "@/lib/session";
import { cn } from "@/lib/utils";

const BankPad = lazy(() => import("./code/bank-pad"));

export type WorkbenchQuestion = {
  id: string;
  ownerId?: string;
  category: string;
  verification: string; // "sql" | "numeric" | "self"
  prompt: string | null;
  hint: string | null;
  solution: string | null;
  explanation: string | null;
  framework: string | null;
  assumptions: string | null;
  expectedShape: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  practiceSchema?: string;
  ask?: string;
};

export type Recorder = (
  outcome: Outcome,
  submission: { verified: boolean; submission?: string },
) => Promise<ActionResult<unknown>>;

/** `next` says what the choice does, because it decides whether you see this again. */
const SELF_RATINGS: { outcome: Outcome; label: string; next: string; tone: string }[] = [
  {
    outcome: "independent",
    label: "Got it on my own",
    next: "Won't come back",
    tone: "hover:border-easy hover:bg-easy/10",
  },
  {
    outcome: "minor_hint",
    label: "Needed a small hint",
    next: "Won't come back",
    tone: "hover:border-medium hover:bg-medium/10",
  },
  {
    outcome: "major_hint",
    label: "Needed a lot of help",
    next: "Comes back soon",
    tone: "hover:border-medium hover:bg-medium/10",
  },
  {
    outcome: "unsolved",
    label: "Couldn't do it",
    next: "Comes back soon",
    tone: "hover:border-hard hover:bg-hard/10",
  },
];

/**
 * Everything needed to work one question and finish it, in one place.
 *
 * Today's session and the question page both render this, so a question can be
 * completed from wherever you meet it. Before, a self-graded question could not
 * be marked on its own page at all, and on Today it took Start, then Complete,
 * then a popup, with the answer on a different page.
 */
export function Workbench({
  question: q,
  record,
  onEngage,
  saved,
  after,
}: {
  question: WorkbenchQuestion;
  record: Recorder;
  /** First sign of actual work. The session uses it to start the clock. */
  onEngage?: () => void;
  /** The outcome already on record, if this question is finished. */
  saved?: Outcome | null;
  /** Rendered next to the confirmation, e.g. a "Next question" button. */
  after?: React.ReactNode;
}) {
  const insertRef = useRef<InsertColumn | null>(null);
  const seen = useRef({ hint: false, answer: false });
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState(false);
  const [notes, setNotes] = useState("");
  const [recorded, setRecorded] = useState<Outcome | null>(saved ?? null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // Coding questions with tests run and get marked right here.
  const codeSlug = q.category === "DSA" ? slugForQuestion(q.id) : undefined;
  const selfGraded = q.verification === "self" && !codeSlug;
  const draftKey = selfGraded && q.ownerId ? "lyff.notes." + q.ownerId + "." + q.id : null;

  // A written answer survives a reload or a wander to another question, the way
  // a SQL draft already does. Read after mount so server and client agree.
  useEffect(() => {
    try {
      const draft = draftKey && sessionStorage.getItem(draftKey);
      if (draft) setNotes(draft);
    } catch {
      /* Storage may be disabled. */
    }
  }, [draftKey]);

  function write(text: string) {
    setNotes(text);
    try {
      if (draftKey) sessionStorage.setItem(draftKey, text);
    } catch {
      /* Keep editing in memory. */
    }
  }

  const isSql = q.verification === "sql";
  const hasAnswer = Boolean(q.solution || q.explanation);

  function save(outcome: Outcome, verified: boolean, submission?: string) {
    setError(null);
    start(async () => {
      const r = await record(outcome, { verified, submission });
      if (r.ok) setRecorded(outcome);
      else setError(r.error);
    });
  }

  const brief = (
    <div className="min-w-0 space-y-5">
      {q.prompt && <p className="whitespace-pre-wrap text-[15px] leading-7">{q.prompt}</p>}
      {q.assumptions && (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">State your assumptions: </span>
          {q.assumptions}
        </p>
      )}
      {q.category === "DSA" && q.sourceUrl && (
        <p className="text-sm text-muted-foreground">
          This is a short restatement. The full statement and test cases are on{" "}
          <a
            href={q.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-primary hover:underline"
          >
            {q.sourceName ?? "the source site"} ↗
          </a>
          .
        </p>
      )}
      {isSql && <ExpectedOutput expectedShape={q.expectedShape} />}
      {isSql && q.practiceSchema && (
        <SchemaBrowser
          schema={q.practiceSchema}
          reference={q.solution ?? q.prompt ?? ""}
          onInsert={(text) => insertRef.current?.(text)}
        />
      )}
    </div>
  );

  const work = (
    <div className="space-y-4" onFocusCapture={onEngage}>
      {selfGraded ? (
        <textarea
          value={notes}
          onChange={(e) => write(e.target.value)}
          rows={6}
          aria-label="Your answer"
          placeholder="Write your answer here, then compare it with the model answer."
          className="w-full resize-y rounded-md border border-border bg-background p-3 text-sm leading-relaxed focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      ) : (
        <AnswerPanel
          questionId={q.id}
          verification={q.verification}
          schema={q.practiceSchema}
          insertRef={insertRef}
          draftKey={q.ownerId ? "lyff.editor." + q.ownerId + "." + q.id : undefined}
          ask={q.ask}
          onGraded={(correct, submission) => {
            // Only a correct answer finishes the question. A wrong one is a
            // step on the way; you choose when to give up.
            if (correct && !recorded) save(outcomeForCorrect(seen.current), true, submission);
          }}
        />
      )}
    </div>
  );

  // Side by side on a computer, because comparing is the point. The wrappers are
  // always there, so opening the answer never remounts what you were typing in.
  const compare = selfGraded && answer;

  return (
    <div className="space-y-5">
      <div
        className={cn(
          "space-y-5",
          compare &&
            "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-6 lg:space-y-0",
        )}
      >
        <div className={cn("space-y-5", compare && "lg:sticky lg:top-24")}>
          {codeSlug ? (
            <div onFocusCapture={onEngage}>
              <Suspense fallback={<p className="py-10 text-sm text-muted-foreground">Loading the editor…</p>}>
                <BankPad
                  slug={codeSlug}
                  sourceUrl={q.sourceUrl}
                  onSeen={(what) => (seen.current[what] = true)}
                  onSolved={(code) => {
                    if (!recorded) save(outcomeForCorrect(seen.current), true, code);
                  }}
                />
              </Suspense>
            </div>
          ) : (
            <div
              className={cn(isSql && "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}
            >
              {brief}
              <div className={cn("min-w-0", !isSql && "mt-4")}>{work}</div>
            </div>
          )}

          {/* A coding question carries its own hint and solution tabs. */}
          {!codeSlug && (
            <div className="flex flex-wrap gap-2">
              {q.hint && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-expanded={hint}
                  onClick={() => {
                    onEngage?.();
                    seen.current.hint = true;
                    setHint((v) => !v);
                  }}
                >
                  <Lightbulb className="size-4" />
                  {hint ? "Hide hint" : "Hint"}
                </Button>
              )}
              {hasAnswer && (
                <Button
                  type="button"
                  size="sm"
                  // Loud only once there is something to compare, so the first thing the
                  // screen asks for is your own attempt.
                  variant={selfGraded && notes.trim() && !answer && !recorded ? "default" : "outline"}
                  aria-expanded={answer}
                  onClick={() => {
                    onEngage?.();
                    seen.current.answer = true;
                    setAnswer((v) => !v);
                  }}
                >
                  <Eye className="size-4" />
                  {answer
                    ? "Hide answer"
                    : selfGraded && notes.trim()
                      ? "Compare with the answer"
                      : "Show answer"}
                </Button>
              )}
            </div>
          )}

          {hint && q.hint && (
            <p className="animate-fade-in rounded-md border border-medium/30 bg-medium/10 p-3 text-sm leading-relaxed">
              {q.hint}
            </p>
          )}
        </div>

        {answer && (
          <div
            className={cn(
              "animate-fade-in space-y-3 rounded-lg border border-border bg-secondary/30 p-4",
              // A comfortable line to read; tables and code may use the full width.
              !isSql && "[&_li]:max-w-[44rem] [&_p]:max-w-[46rem]",
            )}
          >
            {q.solution &&
              (isSql || q.category === "DSA" || q.category === "Python" ? (
                <pre className="overflow-x-auto rounded-md border border-border bg-background p-3 text-xs leading-relaxed">
                  {q.solution}
                </pre>
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-7">{q.solution}</p>
              ))}
            {q.framework && (
              <p className="text-sm">
                <span className="font-medium">Framework: </span>
                {q.framework}
              </p>
            )}
            {q.explanation &&
              // Library-backed answers use headings, lists and tables. The rest are
              // plain text whose line breaks matter, which Prose would join up.
              (/\*\*|```/.test(q.explanation) ? (
                <Prose className="leading-7 text-muted-foreground">
                  {q.explanation.replace(/^(Common mistakes|Likely follow-ups)$/gm, "**$1**")}
                </Prose>
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{q.explanation}</p>
              ))}
            {isSql && <MysqlNotes solution={q.solution} />}
          </div>
        )}
      </div>

      {/* Held at the bottom of the screen while a long answer is open: this is the
          next thing to do, and it used to sit a screen or two further down. */}
      <div
        className={cn(
          "border-t border-border pt-4",
          (recorded || (selfGraded && answer)) &&
            "sticky bottom-[calc(3.7rem+env(safe-area-inset-bottom))] z-20 -mx-4 bg-card px-4 pb-3 sm:-mx-5 sm:px-5 lg:bottom-0",
        )}
      >
        {recorded ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm">
              <span className="flex size-6 items-center justify-center rounded-full bg-easy/15 text-easy">
                <Check className="size-4" />
              </span>
              <span>
                Saved · <span className="font-medium">{OUTCOME_LABELS[recorded]}</span>
              </span>
            </p>
            {after}
          </div>
        ) : selfGraded && !answer ? (
          <p className="text-sm text-muted-foreground">
            Have a go first, then open the answer and say how it went.
          </p>
        ) : selfGraded ? (
          <div>
            <p className="mb-2 text-sm font-medium">How did it go?</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SELF_RATINGS.map((r) => (
                <button
                  type="button"
                  key={r.outcome}
                  disabled={pending}
                  onClick={() => save(r.outcome, false, notes.trim() || undefined)}
                  className={cn(
                    "rounded-md border border-border px-2 py-2 text-[13px] sm:px-3 sm:text-sm transition-colors disabled:opacity-50",
                    r.tone,
                  )}
                >
                  <span className="block font-medium">{r.label}</span>
                  <span className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{r.next}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => save("unsolved", false)}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
          >
            I couldn&rsquo;t solve this one. Bring it back soon.
          </button>
        )}
        {pending && <p className="mt-2 text-xs text-muted-foreground">Saving…</p>}
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}
