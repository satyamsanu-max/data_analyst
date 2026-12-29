"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Circle, CircleCheck, CircleDashed, Clock3, Code2, Play, Search } from "lucide-react";
import { dailySet, localDay, type CodeSummary, type SolvedDays } from "@/lib/judge/daily";
import { cn } from "@/lib/utils";
import { Level } from "../level";
import { WarmupTabs } from "../warmup-tabs";
import { codeProfile, useMounted } from "./store";
import { StreakCard, StreakChip } from "./streak";

type Status = "Solved" | "In progress" | "Unsolved";
const LEVELS = ["Easy", "Medium", "Hard"];

/** Local day, and hours and minutes left in it. */
function useToday() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  if (!now) return { day: 0, left: "" };
  const minutes = 24 * 60 - now.getHours() * 60 - now.getMinutes();
  return {
    day: localDay(now),
    left: minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`,
  };
}

/** What this browser knows, plus what the account has solved elsewhere. */
export function useSolved(account: Record<string, number>): SolvedDays {
  const { solved } = codeProfile.use();
  const all: SolvedDays = {};
  for (const [slug, at] of Object.entries(account)) all[slug] = localDay(new Date(at));
  for (const [slug, day] of Object.entries(solved)) all[slug] = Math.min(day, all[slug] ?? day);
  return all;
}

export function DsaHome({
  problems,
  account,
  signedIn,
}: {
  problems: CodeSummary[];
  /** Solved on the account: slug to the time it was last answered. */
  account: Record<string, number>;
  signedIn: boolean;
}) {
  const mounted = useMounted();
  const { drafts } = codeProfile.use();
  const solved = useSolved(account);
  const { day, left } = useToday();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState("");

  const statusOf = (slug: string): Status =>
    slug in solved
      ? "Solved"
      : ["python", "cpp", "java"].some((l) => drafts[`${slug}.${l}`]?.trim())
        ? "In progress"
        : "Unsolved";
  const today = day ? dailySet(problems, solved, day) : [];
  const doneToday = (slug: string) => solved[slug] === day;
  const done = today.filter((p) => doneToday(p.slug)).length;
  const next = today.find((p) => !doneToday(p.slug));
  const list = problems.filter(
    (p) =>
      (!level || p.level === level) &&
      (!topic || p.topic === topic) &&
      (!status || statusOf(p.slug) === status) &&
      `${p.title} ${p.topic}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const total = problems.filter((p) => p.slug in solved).length;
  const ready = mounted && day > 0;

  return (
    <>
      <WarmupTabs active="dsa" signedIn={signedIn}>
        <StreakChip />
      </WarmupTabs>

      <section className="challenge" aria-label="Today's questions">
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-[#ff995d]">
              <Code2 size={17} />
              DSA warm-ups
            </span>
            {left && (
              <>
                <span className="h-3.5 border-l border-white/25" />
                <span className="flex items-center gap-1.5 text-xs text-white/80">
                  <Clock3 size={14} />
                  New set in {left}
                </span>
              </>
            )}
          </div>
          <h1 className="mb-2 mt-3 max-w-[21ch] text-[27px] font-[660] leading-tight tracking-[-.04em] sm:text-[32px]">
            {ready && !next ? "That's today's set done." : "Three questions for today"}
          </h1>
          <p className="max-w-[46ch] text-sm leading-6 text-white/80">
            Write C++, Python or Java here. Your code runs and gets checked on the spot.
          </p>
          {ready && (
            <Link className="cta mt-6" href={next ? `/dsa/${next.slug}` : "#all"}>
              {next ? <Play size={15} fill="currentColor" /> : <CircleCheck size={17} />}
              {!next
                ? "Keep practising"
                : done
                  ? `Continue · ${done} of ${today.length} done`
                  : "Start today's set"}
            </Link>
          )}
          {!ready && <span className="cta invisible mt-6">Start</span>}
        </div>
      </section>

      <ol className="mt-4 grid gap-3 md:grid-cols-3" aria-label="Today's three">
        {ready
          ? today.map((p, i) => {
              const finished = doneToday(p.slug);
              return (
                <li key={p.slug}>
                  <Link
                    href={`/dsa/${p.slug}`}
                    className="surface group flex h-full items-start gap-3 p-4 transition-colors hover:border-primary/50"
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular-nums",
                        finished ? "bg-easy/15 text-easy" : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {finished ? <Check size={15} aria-label="Solved" /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium leading-snug group-hover:text-primary">
                        {p.title}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                        <Level name={p.level} />
                        {p.topic}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })
          : [1, 2, 3].map((i) => <li key={i} className="surface h-[86px]" aria-hidden />)}
      </ol>

      <div
        id="all"
        className="mt-10 grid scroll-mt-24 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_310px] xl:gap-9"
      >
        <section className="min-w-0">
          <div className="mb-5 flex items-center gap-3">
            <h2 className="text-[23px] font-[650] leading-8 tracking-[-.035em]">All questions</h2>
            <span
              className="rounded-md bg-secondary px-2 py-0.5 text-[13px] font-medium tabular-nums text-muted-foreground"
              aria-live="polite"
            >
              {list.length}
            </span>
          </div>
          <div className="filters">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
              <input
                className="field w-full !pl-9"
                placeholder="Search questions"
                aria-label="Search questions"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Pick label="Difficulty" value={level} change={setLevel} options={LEVELS} />
            <Pick
              label="Topic"
              value={topic}
              change={setTopic}
              options={[...new Set(problems.map((p) => p.topic))]}
            />
            <Pick
              label="Status"
              value={status}
              change={setStatus}
              options={["Solved", "In progress", "Unsolved"]}
            />
          </div>
          <div className="mt-5 border-t">
            {list.map((p) => {
              const state = statusOf(p.slug);
              const Icon = state === "Solved" ? CircleCheck : state === "In progress" ? CircleDashed : Circle;
              return (
                <div key={p.slug} className="problem-item flex items-center gap-3 px-2 sm:gap-4 sm:px-4">
                  <span
                    title={state}
                    className={cn(
                      "shrink-0",
                      state === "Solved"
                        ? "text-easy"
                        : state === "In progress"
                          ? "text-medium"
                          : "text-muted-foreground/45",
                    )}
                  >
                    <Icon size={16} />
                    <span className="sr-only">{state}</span>
                  </span>
                  <Link className="problem-link min-w-0 flex-1" href={`/dsa/${p.slug}`}>
                    {p.title}
                  </Link>
                  <span className="hidden w-40 text-[13px] text-muted-foreground sm:block">{p.topic}</span>
                  <span className="w-20 shrink-0">
                    <Level name={p.level} />
                  </span>
                </div>
              );
            })}
            {!list.length && (
              <div className="px-4 py-16 text-center text-sm text-muted-foreground">
                No questions match.
                <button
                  className="mx-auto mt-3 block text-primary"
                  onClick={() => {
                    setSearch("");
                    setLevel("");
                    setTopic("");
                    setStatus("");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>
        <aside className="space-y-5">
          <StreakCard />
          <div className="surface p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-semibold tracking-tight">Solved</h2>
              <span className="text-sm tabular-nums text-muted-foreground">
                <span className="font-semibold text-foreground">{total}</span> of {problems.length}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${(100 * total) / problems.length}%` }}
              />
            </div>
            <dl className="mt-4 space-y-2 text-[13px]">
              {LEVELS.map((l) => {
                const of = problems.filter((p) => p.level === l);
                return (
                  <div key={l} className="flex justify-between">
                    <dt className={l === "Easy" ? "text-easy" : l === "Medium" ? "text-medium" : "text-hard"}>
                      {l}
                    </dt>
                    <dd className="tabular-nums">
                      {of.filter((p) => p.slug in solved).length}{" "}
                      <span className="text-muted-foreground">/ {of.length}</span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <p className="text-[13px] leading-5 text-muted-foreground">
            {signedIn
              ? "Solve one here and it's marked solved on your account too. Your code and streak stay in this browser."
              : "No account needed. Your code, progress and streak stay in this browser."}
          </p>
          {!signedIn && (
            <a className="inline-block text-sm font-medium text-primary hover:underline" href="/signup">
              Create a free account for a full daily plan
            </a>
          )}
        </aside>
      </div>
    </>
  );
}

function Pick({
  label,
  value,
  change,
  options,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  options: string[];
}) {
  return (
    <select className="field" aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
