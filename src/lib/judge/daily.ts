import type { CodeProblem } from "./types";

export type CodeSummary = Pick<CodeProblem, "slug" | "title" | "level" | "topic">;
/** The local day number on which each problem was first solved. */
export type SolvedDays = Record<string, number>;

export const DAILY_COUNT = 3;

/** A steady shuffle: the same day gives the same order on every visit. */
function rank(slug: string, day: number): number {
  let h = 2166136261 ^ day;
  for (const c of slug) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * Today's three: an easy one to start, a medium one, then something harder.
 *
 * Solving one keeps it on today's list with a tick and removes it from every
 * day after. When fewer than three are unsolved, the longest-ago solves fill in.
 */
export function dailySet<T extends CodeSummary>(problems: T[], solved: SolvedDays, day: number): T[] {
  const old = (p: T) => solved[p.slug] < day;
  const open = problems.filter((p) => !old(p)).sort((a, b) => rank(a.slug, day) - rank(b.slug, day));
  const again = problems.filter(old).sort((a, b) => solved[a.slug] - solved[b.slug]);

  const set: T[] = [];
  const take = (p?: T) => {
    if (p && set.length < DAILY_COUNT && !set.includes(p)) set.push(p);
  };
  take(open.find((p) => p.level === "Easy"));
  take(open.find((p) => p.level === "Medium"));
  const topics = set.map((p) => p.topic);
  take(open.find((p) => p.level !== "Easy" && !set.includes(p) && !topics.includes(p.topic)));
  [...open, ...again].forEach(take);
  return set;
}

export const localDay = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
