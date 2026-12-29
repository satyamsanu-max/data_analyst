"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Check,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleDashed,
  Clock3,
  Database,
  Flame,
  Layers,
  Play,
  Search,
  Shuffle,
  Trophy,
  X,
} from "lucide-react";
import { SiAirbnb, SiNetflix, SiSpotify } from "react-icons/si";
import { FaAmazon } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { cn } from "@/lib/utils";
import { plans, problems, levels, byId } from "./problems";
const WarmupEditor = React.lazy(() => import("./workspace").then((m) => ({ default: m.WarmupEditor })));

export type Problem = (typeof problems)[number];
type Profile = { solved: number[]; saved: number[]; days: number[]; drafts: Record<number, string> };
const initial: Profile = { solved: [], saved: [], days: [], drafts: {} };
const key = "lyff.warmup.v1";
const toggle = (arr: number[], id: number) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
const dayIndex = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
const stateOf = (p: Profile, id: number) =>
  p.solved.includes(id) ? "Solved" : p.drafts[id]?.trim() ? "In progress" : "Unsolved";
const icons: Record<string, React.ReactNode> = {
  Airbnb: <SiAirbnb color="#ff626c" />,
  Spotify: <SiSpotify color="#1ed760" />,
  Netflix: <SiNetflix color="#ef1822" />,
  Amazon: <FaAmazon color="#ffa321" />,
  Google: <FcGoogle />,
  Uber: (
    <span className="grid size-[18px] place-items-center rounded bg-foreground text-xs font-bold text-background">
      U
    </span>
  ),
};
export function Company({ name }: { name: string }) {
  return (
    <span className="company" title={"Practice scenario inspired by " + name}>
      {icons[name]}
      {name}
    </span>
  );
}
export function Level({ name }: { name: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[13px] font-medium",
        name === "Easy" ? "text-easy" : name === "Medium" ? "text-medium" : "text-hard",
      )}
    >
      <svg width="14" height="13" viewBox="0 0 14 13" aria-hidden>
        {[4, 8, 12].map((h, i) => (
          <rect
            key={i}
            x={5 * i}
            y={13 - h}
            height={h}
            width="3.2"
            rx=".8"
            fill="currentColor"
            opacity={levels.indexOf(name) >= i ? 1 : 0.25}
          />
        ))}
      </svg>
      {name}
    </span>
  );
}
export function Save({ saved, change, title }: { saved: boolean; change: () => void; title: string }) {
  const label = (saved ? "Remove bookmark for " : "Bookmark ") + title;
  return (
    <button
      className={cn("icon-btn", saved && "text-primary")}
      title={label}
      aria-label={label}
      aria-pressed={saved}
      onClick={change}
    >
      <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

function Challenge({ problem, done, started }: { problem: Problem; done: boolean; started: boolean }) {
  const [remaining, time] = useState("--:--:--");
  useEffect(() => {
    function tick() {
      const now = new Date(),
        end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const n = Math.ceil((end.valueOf() - now.valueOf()) / 1000);
      time(
        [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
          .map((t) => String(t).padStart(2, "0"))
          .join(":"),
      );
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="challenge" aria-label="Daily challenge">
      <div className="relative z-10">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-[#ff995d]">
            <CalendarDays size={17} />
            Daily challenge
          </span>
          <span className="h-3.5 border-l border-white/25" />
          <span
            className="flex items-center gap-1.5 font-mono text-xs text-white/80"
            title="Time until the next daily problem"
          >
            <Clock3 size={14} />
            {remaining}
          </span>
        </div>
        <h1 className="mb-2 mt-3 max-w-[21ch] text-[27px] font-[660] leading-tight tracking-[-.04em] sm:text-[32px]">
          {problem.title}
        </h1>
        <div className="flex items-center gap-2.5 text-sm text-white/80">
          <Level name={problem.level} />
          <span className="opacity-40">•</span>SQL<span className="opacity-40">•</span>
          {problem.topic}
        </div>
        <a className="cta mt-6" href={"#sql-" + problem.id}>
          {done ? <CircleCheck size={17} /> : <Play size={15} fill="currentColor" />}
          {done ? "Review challenge" : started ? "Resume challenge" : "Solve challenge"}
        </a>
      </div>
    </section>
  );
}

function Progress({ profile, today }: { profile: Profile; today: number }) {
  const n = profile.solved.length,
    total = problems.length;
  let streak = 0;
  let d = profile.days.includes(today) ? today : today - 1;
  while (profile.days.includes(d--)) streak++;
  const start = today - ((new Date(today * 86400000).getUTCDay() + 6) % 7);
  return (
    <div className="surface px-5 pb-5 pt-[18px]">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold tracking-tight">Your progress</h2>
        <span
          className="flex items-center gap-1 text-[13px] text-muted-foreground"
          title="Consecutive days solved"
        >
          <Flame size={16} className="fill-primary text-primary" />
          {streak} {streak === 1 ? "day" : "days"}
        </span>
      </div>
      <div className="my-5 flex items-center gap-6">
        <div className="relative grid size-[104px] shrink-0 place-items-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 104 104" aria-hidden>
            <circle
              cx="52"
              cy="52"
              r="47"
              stroke="currentColor"
              className="text-secondary"
              fill="none"
              strokeWidth="7"
            />
            {n > 0 && (
              <circle
                cx="52"
                cy="52"
                r="47"
                stroke="currentColor"
                className="text-primary"
                fill="none"
                strokeLinecap="round"
                strokeWidth="7"
                pathLength="100"
                strokeDasharray={(100 * n) / total + " 100"}
              />
            )}
          </svg>
          <div className="text-center">
            <div className="text-[26px] font-semibold leading-tight tracking-tight">
              {n}
              <span className="text-sm font-normal text-muted-foreground"> / {total}</span>
            </div>
            <div className="text-xs text-muted-foreground">Solved</div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          {levels.map((l) => {
            const list = problems.filter((p) => p.level === l);
            const count = list.filter((p) => profile.solved.includes(p.id)).length;
            return (
              <div className="flex justify-between gap-3 text-[13px]" key={l}>
                <span className={l === "Easy" ? "text-easy" : l === "Medium" ? "text-medium" : "text-hard"}>
                  {l}
                </span>
                <span className="font-medium tabular-nums">
                  {count} <span className="text-muted-foreground">/ {list.length}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div
        className={cn("flex justify-between border-t pt-4", !today && "invisible")}
        aria-label="This week's activity"
      >
        {"MTWTFSS".split("").map((label, i) => {
          const day = start + i,
            done = profile.days.includes(day);
          return (
            <span
              key={i}
              className="grid justify-items-center gap-2 text-xs text-muted-foreground"
              title={new Date(day * 86400000).toISOString().slice(0, 10) + (done ? " · Solved" : "")}
            >
              {label}
              <span
                className={cn(
                  "grid size-[24px] place-items-center rounded-full",
                  done
                    ? "bg-primary text-primary-foreground"
                    : day === today
                      ? "border border-primary bg-primary/10 text-primary"
                      : "bg-secondary",
                )}
              >
                {done ? <Check size={14} /> : new Date(day * 86400000).getUTCDate()}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
export function Warmup({
  intro,
  outro,
  questions = "",
  signedIn = false,
  demo = false,
}: {
  /** Shown around a short list on the front page, and only there. */
  intro?: React.ReactNode;
  outro?: React.ReactNode;
  /** How many questions an account opens up, already rounded: "1,200+". */
  questions?: string;
  signedIn?: boolean;
  demo?: boolean;
}) {
  const [profile, update] = useState<Profile>(initial);
  const [error, setError] = useState(false);
  const [hash, setHash] = useState("");
  const [today, setDay] = useState(0);
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const [origin, setOrigin] = useState("#practice");
  const previous = useRef("");
  const [ready, setReady] = useState(false);
  const reset = () => {
    setSearch("");
    setTopic("");
    setDifficulty("");
    setStatus("");
  };
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null");
      if (stored && [stored.solved, stored.saved, stored.days].every(Array.isArray) && stored.drafts)
        update(stored);
    } catch {
      setError(true);
    }
    setReady(true);
    const clock = () => setDay(dayIndex(new Date()));
    clock();
    const timer = setInterval(clock, 1000);
    const change = () => {
      const h = location.hash;
      setHash(h);
      const leaving = previous.current.startsWith("#sql-");
      if (h.startsWith("#sql-") && !leaving) setOrigin(previous.current || "#practice");
      if (!h.startsWith("#sql-") && (!leaving || h === "#saved" || h.startsWith("#plan-"))) reset();
      previous.current = h;
      window.scrollTo(0, 0);
    };
    const keydown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        searchRef.current &&
        !(e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")
      ) {
        e.preventDefault();
        searchRef.current.focus();
      }
    };
    change();
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", keydown);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", keydown);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(profile));
    } catch {
      setError(true);
    }
  }, [profile, ready]);
  const save = (id: number) => update((p) => ({ ...p, saved: toggle(p.saved, id) }));
  const active = hash.startsWith("#sql-") ? byId(hash.slice(5)) : null;
  const bookmark = (p: Problem) => (
    <Save title={p.title} saved={profile.saved.includes(p.id)} change={() => save(p.id)} />
  );
  const context = active ? origin : hash;
  const saved = context === "#saved",
    study = context === "#plans";
  const plan = context.startsWith("#plan-") ? plans[Number(context.slice(6))] : null;
  const pool = plan
    ? plan.ids.map(byId).filter((p): p is Problem => !!p)
    : saved
      ? problems.filter((p) => profile.saved.includes(p.id))
      : problems;
  const list = pool.filter(
    (p) =>
      (!topic || p.topic === topic) &&
      (!difficulty || p.level === difficulty) &&
      (!status || stateOf(profile, p.id) === status) &&
      [p.title, p.company, p.topic, "SQL"].join(" ").toLowerCase().includes(search.trim().toLowerCase()),
  );
  const daily = problems[today ? (today + 17) % problems.length : 0];
  const alert = error ? (
    <p role="status" className="mb-3 text-sm text-medium">
      Browser storage is unavailable. Keep this tab open to retain progress.
    </p>
  ) : null;
  const contextNote = (
    <p className="mt-4 text-[13px] leading-5 text-muted-foreground">
      Warm-ups use SQLite. Results stay in this browser and are separate from account progress.
    </p>
  );
  if (active) {
    const startAt = list.findIndex((item) => item.id === active.id) + 1;
    const sequence = list.slice(startAt).concat(list.slice(0, startAt));
    return (
      <>
        {alert}
        <React.Suspense fallback={<p className="py-8 text-sm text-muted-foreground">Loading editor…</p>}>
          <WarmupEditor
            back={origin}
            key={active.id}
            problem={active}
            bookmark={bookmark(active)}
            initial={profile.drafts[active.id] ?? ""}
            onChange={(sql) => update((p) => ({ ...p, drafts: { ...p.drafts, [active.id]: sql } }))}
            onSolve={() =>
              update((p) => ({
                ...p,
                solved: [...new Set([...p.solved, active.id])],
                days: [...new Set([...p.days, today])],
              }))
            }
            next={sequence.find((p) => p.id !== active.id && !profile.solved.includes(p.id))?.id}
          />
        </React.Suspense>
        {contextNote}
      </>
    );
  }
  const studyPlans = (
    <div className="surface px-5 pt-[18px]">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold tracking-tight">Study plans</h2>
        {!study && (
          <a href="#plans" className="text-[13px] font-medium text-primary hover:underline">
            View all
          </a>
        )}
      </div>
      <div className="divide-y">
        {plans.map((p, i) => {
          const Icon = [Database, Layers, Trophy][i];
          const n = p.ids.filter((id) => profile.solved.includes(id)).length;
          return (
            <a key={p.name} className="group flex items-center gap-3 py-3.5" href={"#plan-" + i}>
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-lg",
                  ["bg-primary/10 text-primary", "bg-easy/10 text-easy", "bg-medium/10 text-medium"][i],
                )}
              >
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-sm font-medium group-hover:text-primary">{p.name}</strong>
                {study && <span className="mt-1 block text-sm text-muted-foreground">{p.description}</span>}
                <span className="block pt-1 text-xs text-muted-foreground">
                  {n} of {p.ids.length} solved
                </span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary" />
            </a>
          );
        })}
      </div>
    </div>
  );
  const prompt = demo ? null : signedIn ? (
    <a className="cta mt-4" href="/practice">
      Open question bank
    </a>
  ) : (
    <div className="mt-6 border-t pt-5">
      <h3 className="font-semibold">Preparing for interviews?</h3>
      <p className="my-2 text-sm leading-6 text-muted-foreground">
        Get a daily plan for your role, from {questions || "hundreds of"} questions across SQL, Python, statistics,
        product and more.
      </p>
      <a className="mt-2 inline-block text-sm font-medium text-primary hover:underline" href="/signup">
        Create a free account
      </a>
    </div>
  );
  const row = (p: Problem) => {
    const label = stateOf(profile, p.id);
    const Icon = label === "Solved" ? CircleCheck : label === "In progress" ? CircleDashed : Circle;
    return (
      <div className="problem-grid problem-item" key={p.id}>
        <span
          title={label}
          className={cn(
            "justify-self-center",
            label === "Solved"
              ? "text-easy"
              : label === "In progress"
                ? "text-medium"
                : "text-muted-foreground/45",
          )}
        >
          <Icon size={16} />
          <span className="sr-only">{label}</span>
        </span>
        <a className="problem-link" href={"#sql-" + p.id}>
          {p.title}
        </a>
        <span className="hide-small flex">
          <Company name={p.company} />
        </span>
        <Level name={p.level} />
        {bookmark(p)}
      </div>
    );
  };
  if (intro && !study && !saved && !plan && hash !== "#practice")
    return (
      <>
        {alert}
        {intro}
        <section className="pt-14 sm:pt-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[28px] font-semibold tracking-[-.035em]">Warm up without an account</h2>
              <p className="mt-1 text-muted-foreground">
                {problems.length} SQL problems that run and get checked in your browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a className="cta" href={"#sql-" + daily.id}>
                <Play size={14} fill="currentColor" />
                Today&rsquo;s challenge
              </a>
              <a className="cta subtle" href="#practice">
                See all {problems.length}
              </a>
            </div>
          </div>
          <div className="border-t">{problems.slice(0, 5).map(row)}</div>
          <p className="mt-4 text-[13px] text-muted-foreground">
            Original practice problems inspired by these companies.
          </p>
        </section>
        {outro}
      </>
    );
  if (study)
    return (
      <div className="mx-auto max-w-4xl py-3">
        <a className="text-sm text-muted-foreground hover:text-primary" href="#practice">
          All problems
        </a>
        <h1 className="mb-6 mt-2 text-3xl font-semibold">Choose a study plan</h1>
        {studyPlans}
        {prompt}
      </div>
    );
  return (
    <>
      {alert}
      {!plan && !saved && (
        <Challenge
          problem={daily}
          done={profile.solved.includes(daily.id)}
          started={!!profile.drafts[daily.id]}
        />
      )}
      <div
        className={cn(
          "grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_310px] xl:gap-9",
          !plan && !saved && "mt-8",
        )}
      >
        <section className="min-w-0">
          {(plan || saved) && (
            <a className="mb-3 block text-sm text-muted-foreground hover:text-primary" href="#practice">
              All problems
            </a>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-[23px] font-[650] leading-8 tracking-[-.035em]">
                {plan?.name ?? (saved ? "Bookmarks" : "SQL practice")}
              </h2>
              <span
                className="rounded-md bg-secondary px-2 py-0.5 text-[13px] font-medium tabular-nums text-muted-foreground"
                aria-live="polite"
              >
                {list.length}
              </span>
            </div>
            <button
              disabled={!list.length}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary disabled:opacity-50"
              onClick={() => {
                location.hash = "sql-" + list[Math.floor(Math.random() * list.length)].id;
              }}
            >
              <Shuffle size={16} />
              Pick random
            </button>
          </div>
          <div className="filters">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
              <input
                ref={searchRef}
                className="field w-full !pl-9 !pr-9"
                placeholder="Search problems"
                aria-label="Search problems"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search ? (
                <button
                  className="absolute right-2 top-2.5 text-muted-foreground"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              ) : (
                <kbd className="absolute right-3 top-2.5 rounded border border-input px-1.5 text-xs text-muted-foreground">
                  /
                </kbd>
              )}
            </div>
            <select
              className="field"
              aria-label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="">Difficulty</option>
              {levels.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              className="field"
              aria-label="Topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="">Topic</option>
              {[...new Set(pool.map((p) => p.topic))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              className="field"
              aria-label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Status</option>
              {["Solved", "In progress", "Unsolved"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="problem-list">
            <div className="problem-grid table-head">
              <span>Status</span>
              <span>Problem</span>
              <span className="hide-small">Company</span>
              <span>Difficulty</span>
              <span className="sr-only">Bookmark</span>
            </div>
            {list.map(row)}
            {!list.length && (
              <div className="rounded-b-lg border-x border-b px-4 py-16 text-center text-sm text-muted-foreground">
                {saved && !pool.length
                  ? "Use the bookmark icon beside a problem to save it here."
                  : "No problems match your filters."}
                <div className="mt-3 text-primary">
                  {saved && !pool.length ? (
                    <a href="#practice">Browse problems</a>
                  ) : (
                    <button onClick={reset}>Clear filters</button>
                  )}
                </div>
              </div>
            )}
          </div>
          <p className="mt-5 text-[13px] text-muted-foreground">
            Original practice problems inspired by these companies.
          </p>
        </section>
        <aside className="space-y-5">
          <Progress profile={profile} today={today} />
          {studyPlans}
          {prompt}
          {contextNote}
        </aside>
      </div>
    </>
  );
}
