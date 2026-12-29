import Link from "next/link";
import { Building2, BookOpen, Play, Layers, ChevronRight } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { byPriority } from "@/lib/priority";
import { categoryProgress } from "@/lib/stats";
import { activeTrackFor, SOLVED_STATUSES, trackSettings } from "@/lib/plan-service";
import { TRACK_CATEGORIES, type Track } from "@/data/types";
import { questionsVisibleTo } from "@/lib/retired";
import { categorySlug, cn, DD_SECTION_FOR_CATEGORY, STATUS_LABEL } from "@/lib/utils";
import { BankFilters } from "./bank-filters";
import { QuestionRow } from "./question-row";
import { LinkButton, Meter } from "./ui";

export type Filters = { topic?: string; difficulty?: string; status?: string; q?: string };
const isSolved = (status: string) => SOLVED_STATUSES.includes(status);
export async function PracticeBank({ category, filters }: { category?: string; filters: Filters }) {
  const path = category ? "/bank/" + categorySlug(category) : "/practice";
  const user = await requireUserPage(path);
  const [track, all] = await Promise.all([activeTrackFor(user.id), categoryProgress(user.id)]);
  const config = await trackSettings(user.id, track);
  const focus: string[] = config.focusCategories.length
    ? config.focusCategories
    : (TRACK_CATEGORIES[track as Track] ?? []);
  const primary = byPriority(track, focus).filter((name) =>
    all.some((c) => c.category === name && c.total > 0),
  );
  const active = category ?? primary[0] ?? "SQL";
  const categories = [
    ...primary,
    ...all.filter((c) => c.total && !primary.includes(c.category)).map((c) => c.category),
  ];
  const [rows, topics] = await Promise.all([
    prisma.question.findMany({
      where: { ...questionsVisibleTo(user.id), category: active },
      select: {
        id: true,
        title: true,
        difficulty: true,
        estimatedMinutes: true,
        topic: { select: { name: true, slug: true } },
        progress: { where: { userId: user.id }, select: { status: true } },
      },
      orderBy: [{ frequencyScore: "desc" }, { title: "asc" }],
    }),
    prisma.topic.findMany({
      where: { category: active },
      select: { slug: true, name: true },
      orderBy: { weight: "desc" },
    }),
  ]);
  const needle = typeof filters.q === "string" ? filters.q.trim().toLowerCase() : "";
  const questions = rows.map((q) => ({ ...q, status: q.progress[0]?.status ?? "not_started" }));
  const filtered = questions.filter(
    (q) =>
      (!needle || q.title.toLowerCase().includes(needle) || q.topic.name.toLowerCase().includes(needle)) &&
      (!filters.topic || filters.topic === q.topic.slug) &&
      (!filters.difficulty || q.difficulty === filters.difficulty) &&
      (!filters.status || (filters.status === "solved" ? isSolved(q.status) : filters.status === q.status)),
  );
  const solved = questions.filter((q) => isSolved(q.status)).length;
  const remaining = filtered.filter((q) => !isSolved(q.status));
  const next = (!solved && remaining.find((q) => q.difficulty === "Easy")) || remaining[0];
  const details = DD_SECTION_FOR_CATEGORY[active];
  const params = new URLSearchParams();
  for (const key of ["topic", "difficulty", "status", "q"] as const) {
    const value = filters[key];
    if (value && typeof value === "string") params.set(key, value);
  }
  const suffix = params.size ? "?" + params.toString() : "";
  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-semibold tracking-[-.035em]">Practice</h1>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/warmup" size="sm" variant="outline">
            SQL warm-ups
          </LinkButton>
          <LinkButton href="/dsa" size="sm" variant="outline">
            DSA warm-ups
          </LinkButton>
          <LinkButton href="/companies" size="sm" variant="outline">
            <Building2 size={16} />
            By company
          </LinkButton>
        </div>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_284px]">
        <section className="min-w-0 space-y-5">
          <div className="surface space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{active}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {solved} of {questions.length} solved
                </p>
              </div>
              {next && (
                <LinkButton href={"/question/" + next.id + suffix}>
                  <Play size={14} fill="currentColor" />
                  {solved ? "Continue practice" : "Start practice"}
                </LinkButton>
              )}
            </div>
            <Meter value={(100 * solved) / Math.max(1, questions.length)} className="h-1.5" />
            {details && (
              <Link
                href={"/library/" + details}
                className="flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <BookOpen size={15} />
                Review concepts
              </Link>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Categories">
            {categories.map((c) => (
              <Link
                key={c}
                href={"/bank/" + categorySlug(c)}
                aria-current={active === c ? "page" : undefined}
                className="shrink-0 rounded-lg border px-3 py-2 text-sm aria-[current]:border-primary aria-[current]:text-primary"
              >
                {c}
              </Link>
            ))}
          </div>
          <BankFilters
            path={path}
            filters={filters}
            topics={topics}
            statuses={["not_started", "needs_review", "solved", "mastered"].map((value) => ({
              value,
              label: STATUS_LABEL[value],
            }))}
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {filtered.length} {filtered.length === 1 ? "question" : "questions"}
            </span>
            {suffix && (
              <Link href={path} className="text-primary hover:underline">
                Clear filters
              </Link>
            )}
          </div>
          <div className="divide-y border-y">
            {!filtered.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No matches. Try a different topic or difficulty.
              </p>
            )}
            {filtered.map((q) => (
              <QuestionRow
                key={q.id}
                title={q.title}
                href={"/question/" + q.id + suffix}
                state={isSolved(q.status) ? "done" : q.status === "not_started" ? "none" : "started"}
                stateLabel={STATUS_LABEL[q.status]}
                detail={q.topic.name + " · " + q.estimatedMinutes + " min"}
              >
                <span
                  className={cn(
                    "text-[13px] font-medium",
                    q.difficulty === "Easy"
                      ? "text-easy"
                      : q.difficulty === "Medium"
                        ? "text-medium"
                        : "text-hard",
                  )}
                >
                  {q.difficulty}
                </span>
              </QuestionRow>
            ))}
          </div>
        </section>
        <aside className="surface hidden p-3 lg:block">
          <Link
            className="mb-3 flex items-center gap-2 border-b px-2 pb-4 pt-2 text-sm font-medium hover:text-primary"
            href="/tracks"
          >
            <Layers size={17} className="text-primary" />
            {track}
            <ChevronRight size={16} className="ml-auto" />
          </Link>
          {categories.map((name, i) => {
            const item = all.find((c) => c.category === name)!;
            return (
              <div key={name}>
                {i === primary.length && (
                  <h3 className="mb-2 mt-3 border-t px-2 pt-4 text-xs font-medium text-muted-foreground">
                    Other topics
                  </h3>
                )}
                <Link
                  className="flex items-center justify-between gap-1 rounded-lg px-3 py-2.5 text-sm hover:bg-secondary aria-[current]:bg-primary/10 aria-[current]:font-semibold aria-[current]:text-primary"
                  href={"/bank/" + categorySlug(name)}
                  aria-current={active === name ? "page" : undefined}
                >
                  {name}
                  <span className="text-xs font-normal tabular-nums text-muted-foreground">
                    {item.solved}/{item.total}
                  </span>
                </Link>
              </div>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
