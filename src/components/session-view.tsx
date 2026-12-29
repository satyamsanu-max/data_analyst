"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRightLeft, Check, Pause, Play, PartyPopper, SkipForward } from "lucide-react";
import {
  applySwapAction,
  completeTaskAction,
  pauseTaskAction,
  skipTaskAction,
  startTaskAction,
  swapOptionsDetailedAction,
} from "@/app/actions";
import { Workbench, type WorkbenchQuestion } from "./workbench";
import { Badge, Button, LinkButton, Modal } from "./ui";
import { CATEGORIES } from "@/data/types";
import type { Outcome } from "@/lib/mastery";
import { isOpenTask, nextOpenId } from "@/lib/session";
import { CATEGORY_CLASS, DIFFICULTY_CLASS, cn, formatSeconds } from "@/lib/utils";

export type TaskCardData = {
  id: string;
  planId: string;
  position: number;
  plannedMinutes: number;
  status: string;
  outcome: string | null;
  /** Accumulated time from finished run segments. */
  elapsedSeconds: number;
  /** ISO timestamp of the current running segment, or null while paused. */
  startedAt: string | null;
  swapped: boolean;
  /** Also in the previous day's set, and still unsolved. */
  fromLastTime: boolean;
  slotLabel: string;
  question: WorkbenchQuestion & {
    title: string;
    topicName: string;
    pattern: string | null;
    difficulty: string;
    estimatedMinutes: number;
    frequencyScore: number;
    patternValue: number;
    sourceNote: string | null;
    companies: string[];
    masteryScore: number;
    status: string;
    attemptCount: number;
  };
};

/**
 * One question at a time.
 *
 * The previous screen stacked every task fully expanded under a grid of time
 * budgets, so on a phone the first question began more than a screen down and
 * nothing said which one to do next. Here there is one focus, a strip showing
 * where you are, and the rest as a short list underneath.
 */
export function SessionView({ tasks }: { tasks: TaskCardData[] }) {
  const firstOpen = tasks.find(isOpenTask)?.id ?? null;
  const [selected, setSelected] = useState<string | null>(firstOpen);
  const top = useRef<HTMLDivElement>(null);

  // A swap or regenerate replaces the tasks underneath us.
  const current = tasks.find((t) => t.id === selected) ?? tasks.find(isOpenTask) ?? null;

  const done = tasks.filter((t) => t.status === "done").length;
  const minutesLeft = tasks.filter(isOpenTask).reduce((s, t) => s + t.plannedMinutes, 0);
  const finished = tasks.every((t) => !isOpenTask(t));

  function goTo(id: string | null) {
    setSelected(id);
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  return (
    <div ref={top} className="scroll-mt-20 space-y-5">
      <div>
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">
            {done} of {tasks.length} done
          </span>
          <span className="tabular-nums text-muted-foreground">
            {finished ? "Session complete" : `about ${minutesLeft} min left`}
          </span>
        </div>
        <div className="flex gap-1">
          {tasks.map((t, i) => (
            <button
              type="button"
              key={t.id}
              onClick={() => goTo(t.id)}
              aria-label={`Question ${i + 1}: ${t.question.title}`}
              aria-current={t.id === current?.id ? "step" : undefined}
              title={t.question.title}
              style={{ flexGrow: t.plannedMinutes }}
              className="group h-7 basis-0 py-2.5"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-colors",
                  t.status === "done"
                    ? "bg-easy"
                    : t.status === "skipped"
                      ? "bg-muted-foreground/30"
                      : t.id === current?.id
                        ? "border-2 border-primary"
                        : "bg-muted-foreground/20 group-hover:bg-muted-foreground/40",
                )}
              />
            </button>
          ))}
        </div>
      </div>

      {finished && !selected && (
        <div className="surface animate-fade-in p-8 text-center">
          <PartyPopper className="mx-auto size-8 text-primary" />
          <h2 className="mt-3 text-xl font-semibold tracking-tight">That&rsquo;s today done</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {done} of {tasks.length} finished. Tomorrow&rsquo;s session is built from how these went.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <LinkButton href="/practice">Keep practising</LinkButton>
            <LinkButton href="/progress" variant="outline">See progress</LinkButton>
          </div>
        </div>
      )}

      {current && (
        <Focus
          key={current.id}
          task={current}
          number={tasks.findIndex((t) => t.id === current.id) + 1}
          total={tasks.length}
          last={!nextOpenId(tasks, current.id)}
          onNext={() => goTo(nextOpenId(tasks, current.id))}
        />
      )}

      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 text-sm text-muted-foreground">
          <h2 className="font-medium">Today&rsquo;s questions</h2>
          <span className="text-xs">Most important topic first</span>
        </div>
        <ol className="surface divide-y divide-border overflow-hidden">
          {tasks.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => goTo(t.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent",
                  t.id === current?.id && "bg-primary/5",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
                    t.status === "done"
                      ? "border-easy/40 bg-easy/15 text-easy"
                      : t.id === current?.id
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground",
                  )}
                >
                  {t.status === "done" ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "line-clamp-2 text-sm font-medium sm:line-clamp-1",
                      !isOpenTask(t) && "text-muted-foreground",
                    )}
                  >
                    {t.question.title}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {t.question.category} · {t.question.difficulty}
                    {t.status === "skipped" && " · skipped"}
                    {t.fromLastTime && isOpenTask(t) && " · from last time"}
                  </span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {t.plannedMinutes} min
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Focus({
  task,
  number,
  total,
  last,
  onNext,
}: {
  task: TaskCardData;
  number: number;
  total: number;
  last: boolean;
  onNext: () => void;
}) {
  const q = task.question;
  const done = task.status === "done";
  const [running, setRunning] = useState(!done && task.startedAt !== null);
  // Seeded from the accumulated value only: reading the clock during render
  // would give server and client different numbers and break hydration.
  const [elapsed, setElapsed] = useState(task.elapsedSeconds);
  const [swapOpen, setSwapOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    if (task.startedAt && !done) {
      const open = Math.floor((Date.now() - new Date(task.startedAt).getTime()) / 1000);
      setElapsed(task.elapsedSeconds + Math.max(0, open));
    }
  }, [task.elapsedSeconds, task.startedAt, done]);

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(tick);
  }, [running]);

  // Leaving a question stops its clock, so time is not counted twice.
  useEffect(
    () => () => {
      if (runningRef.current) void pauseTaskAction(task.id);
    },
    [task.id],
  );

  /** The clock starts when you start working, not when you press a button. */
  function engage() {
    if (runningRef.current || done || task.status === "skipped") return;
    runningRef.current = true;
    setRunning(true);
    start(async () => {
      const r = await startTaskAction(task.id);
      if (!r.ok) setError(r.error);
    });
  }

  function pause() {
    runningRef.current = false;
    setRunning(false);
    start(async () => {
      const r = await pauseTaskAction(task.id);
      if (!r.ok) setError(r.error);
    });
  }

  const over = elapsed > q.estimatedMinutes * 60;

  return (
    <article className="surface animate-fade-in overflow-clip">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b bg-secondary/20 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>
              Question {number} of {total}
            </span>
            <Badge className={CATEGORY_CLASS[q.category]}>{q.category}</Badge>
            <Badge className={DIFFICULTY_CLASS[q.difficulty]}>{q.difficulty}</Badge>
            <span>{q.topicName}</span>
            {task.fromLastTime && !done && <span>Still open from last time</span>}
          </div>
          <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight">{q.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          {!done && (
            <button
              type="button"
              onClick={running ? pause : engage}
              aria-label={running ? "Pause timer" : "Start timer"}
              className={cn(
                "flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-sm tabular-nums transition-colors hover:bg-accent",
                over && "border-hard/50 text-hard",
              )}
            >
              {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {formatSeconds(elapsed)}
              <span className="text-muted-foreground">/ {q.estimatedMinutes}m</span>
            </button>
          )}
        </div>
      </header>

      <div className="p-4 sm:p-5">
        <Workbench
          question={q}
          onEngage={engage}
          saved={done ? (task.outcome as Outcome) : null}
          record={(outcome, evidence) => {
            runningRef.current = false;
            setRunning(false);
            return pauseTaskAction(task.id).then(() =>
              completeTaskAction(task.id, outcome, evidence),
            );
          }}
          after={
            <Button onClick={onNext}>
              {last ? "Finish session" : "Next question"}
            </Button>
          }
        />

        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

        <footer className="mt-4 flex flex-wrap items-center gap-1 text-muted-foreground">
          {!done && task.status !== "skipped" && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setSwapOpen(true)}>
                <ArrowRightLeft className="size-4" />
                Swap
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  runningRef.current = false;
                  start(async () => {
                    const r = await skipTaskAction(task.id);
                    if (r.ok) onNext();
                    else setError(r.error);
                  });
                }}
              >
                <SkipForward className="size-4" />
                Skip for today
              </Button>
            </>
          )}
          <Link href={`/question/${q.id}`} className="ml-auto text-xs hover:text-foreground hover:underline">
            Source and history
          </Link>
        </footer>
      </div>

      <SwapModal open={swapOpen} onClose={() => setSwapOpen(false)} task={task} />
    </article>
  );
}

type Candidate = {
  id: string;
  title: string;
  category: string;
  topicName: string;
  difficulty: string;
  estimatedMinutes: number;
};

function SwapModal({ open, onClose, task }: { open: boolean; onClose: () => void; task: TaskCardData }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [headroom, setHeadroom] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState(task.question.category);
  const [mode, setMode] = useState<"similar" | "easier" | "harder" | "shorter">("similar");
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    swapOptionsDetailedAction(
      task.planId,
      task.id,
      category === task.question.category ? undefined : [category],
      mode,
    ).then((r) => {
      setLoading(false);
      if (r.ok) {
        setCandidates(r.data.candidates);
        setHeadroom(r.data.headroomMinutes);
      } else setError(r.error);
    });
  }, [open, category, mode, task.planId, task.id, task.question.category]);

  return (
    <Modal open={open} onClose={onClose} wide title="Swap this question" description={task.question.title}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          className="h-9 rounded-md border border-border bg-background px-2 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as typeof mode)}
          aria-label="Preference"
          className="h-9 rounded-md border border-border bg-background px-2 text-sm"
        >
          <option value="similar">Similar</option>
          <option value="easier">Easier</option>
          <option value="harder">Harder</option>
          <option value="shorter">Shorter</option>
        </select>
        {headroom != null && (
          <span className="ml-auto text-xs text-muted-foreground">Up to {headroom} min fits</span>
        )}
      </div>

      {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Finding alternatives…</p>
      ) : candidates.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Nothing fits the time available. Try &ldquo;Shorter&rdquo; or another category.
        </p>
      ) : (
        <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
          {candidates.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() =>
                start(async () => {
                  const r = await applySwapAction(task.planId, task.id, c.id);
                  if (r.ok) onClose();
                  else setError(r.error);
                })
              }
              className="w-full rounded-md border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent"
            >
              <div className="text-sm font-medium">{c.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {c.category} · {c.difficulty} · {c.estimatedMinutes} min · {c.topicName}
              </div>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
