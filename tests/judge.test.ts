import { describe, expect, it } from "vitest";
import { DSA_QUESTIONS } from "../src/data/dsa";
import { BANK_IDS } from "../src/lib/judge/bank-ids";
import { DAILY_COUNT, dailySet, type SolvedDays } from "../src/lib/judge/daily";
import { matches, program, starter, tidyError, verdict } from "../src/lib/judge/harness";
import { CODE_PROBLEMS, codeProblem } from "../src/lib/judge/problems";
import { EXAMPLES, type Language } from "../src/lib/judge/types";
import { afterSubmit, NO_STREAK } from "../src/lib/practice-streak";

const languages: Language[] = ["python", "cpp", "java"];
const p = codeProblem("two-sum")!;
const line = (kind: string, text = "") => `\n@@lyff:${kind} ${text}\n`;

describe("coding problems", () => {
  it("each belongs to the matching question in the bank", () => {
    expect(new Set(CODE_PROBLEMS.map((x) => x.slug)).size).toBe(CODE_PROBLEMS.length);
    expect(Object.keys(BANK_IDS).sort()).toEqual(CODE_PROBLEMS.map((x) => x.slug).sort());
    for (const x of CODE_PROBLEMS) {
      const bank = DSA_QUESTIONS.find((q) => q.id === BANK_IDS[x.slug])!;
      expect(bank.sourceUrl).toBe(`https://leetcode.com/problems/${x.slug}/`);
      expect([bank.title, bank.difficulty]).toEqual([x.title, x.level]);
    }
  });

  it("each has enough tests, a hint, and a solution in every language", () => {
    for (const x of CODE_PROBLEMS) {
      expect(x.tests.length, x.slug).toBeGreaterThan(EXAMPLES + 2);
      for (const t of x.tests) expect(t.args.length, x.slug).toBe(x.params.length);
      expect(x.hint && x.approach && x.statement).toBeTruthy();
      for (const l of languages) {
        expect(x.solution[l], x.slug).toContain(x.fn);
        expect(starter(x, l), x.slug).toContain(x.fn);
        // The solution must not be reachable by submitting the starting code.
        expect(starter(x, l).trim()).not.toBe(x.solution[l].trim());
        expect(program(x, l, x.solution[l], x.tests)).toContain("@@lyff:");
      }
    }
  });

  it("no answer can pass by returning the same thing every time", () => {
    for (const x of CODE_PROBLEMS)
      expect(new Set(x.tests.map((t) => JSON.stringify(t.expected))).size, x.slug).toBeGreaterThan(1);
  });

  it("two sum has exactly one right pair in every test", () => {
    for (const { args } of p.tests) {
      const [nums, target] = args as [number[], number];
      let pairs = 0;
      nums.forEach((a, i) => nums.slice(i + 1).forEach((b) => (pairs += a + b === target ? 1 : 0)));
      expect(pairs).toBe(1);
    }
  });

  it("the shortest window is never a tie", () => {
    const holds = (w: string, t: string) => [...t].every((c) => w.split(c).length >= t.split(c).length);
    for (const { args, expected } of codeProblem("minimum-window-substring")!.tests) {
      const [s, t] = args as [string, string];
      const all = [...s]
        .flatMap((_, i) => [...s].slice(i).map((_, j) => s.slice(i, i + j + 1)))
        .filter((w) => holds(w, t));
      const size = Math.min(...all.map((w) => w.length));
      expect(all.filter((w) => w.length === size)).toEqual(expected ? [expected] : []);
    }
  });

  it("the top k is never a tie", () => {
    for (const { args } of codeProblem("top-k-frequent-elements")!.tests) {
      const [nums, k] = args as [number[], number];
      const counts = [...new Set(nums)].map((n) => nums.filter((x) => x === n).length).sort((a, b) => b - a);
      expect(counts[k - 1]).not.toBe(counts[k]);
    }
  });
});

describe("marking", () => {
  const tests = p.tests.slice(0, 3);
  const run = (stdout: string, extra = {}) => verdict(p, "python", tests, { stdout, stderr: "", ...extra });

  it("order is free only where the question says so", () => {
    expect(matches(p, [3, 0], [0, 3])).toBe(true);
    expect(matches(codeProblem("daily-temperatures")!, [1, 0], [0, 1])).toBe(false);
    const groups = codeProblem("group-anagrams")!;
    expect(matches(groups, [["b"], ["ate", "eat"]], [["eat", "ate"], ["b"]])).toBe(true);
    expect(matches(groups, [["b", "ate", "eat"]], [["eat", "ate"], ["b"]])).toBe(false);
  });

  it("reads right, wrong and failing tests, and keeps what was printed", () => {
    const v = run(
      line("B", "0") +
        "looking\n" +
        line("R", "[0,3]") +
        line("B", "1") +
        line("R", "[1,1]") +
        line("B", "2") +
        line("X", '"KeyError: 4"'),
    );
    expect(v).toMatchObject({
      kind: "ran",
      passed: 1,
      cases: [
        { status: "passed", printed: "looking" },
        { status: "wrong", got: [1, 1] },
        { status: "error", message: "KeyError: 4" },
      ],
    });
  });

  it("a crash or an endless loop fails its own test and skips the rest", () => {
    const started = line("B", "0") + line("R", "[0,3]") + line("B", "1");
    expect(run(started, { stderr: "Program terminated with signal SIGSEGV (11)" })).toMatchObject({
      passed: 1,
      cases: [{ status: "passed" }, { status: "error" }, { status: "not-run" }],
    });
    expect(run(started + line("T"))).toMatchObject({
      cases: [{}, { status: "timeout" }, { status: "not-run" }],
    });
  });

  it("code that never started is not marked at all", () => {
    expect(run("", { compileError: "boom" })).toMatchObject({ kind: "build" });
    expect(run("", { stderr: '  File "/app/x.s", line 4\n    pas s\nSyntaxError: invalid syntax' })).toEqual({
      kind: "build",
      message: "Line 3\n    pas s\nSyntaxError: invalid syntax",
    });
  });

  it("reports the line the person sees in the editor", () => {
    expect(tidyError("<source>:4: error: ';' expected", "java")).toBe("Line 3: error: ';' expected");
    expect(tidyError("solution.cpp:4:16: error: 'x' was not declared", "cpp")).toBe(
      "Line 4: error: 'x' was not declared",
    );
  });
});

describe("the daily three", () => {
  const list = CODE_PROBLEMS;
  const slugs = (solved: SolvedDays, day: number) => dailySet(list, solved, day).map((x) => x.slug);

  it("is three different questions, easy first, and the same all day", () => {
    for (let day = 20000; day < 20060; day++) {
      const set = dailySet(list, {}, day);
      expect(new Set(set).size).toBe(DAILY_COUNT);
      expect([set[0].level, set[1].level]).toEqual(["Easy", "Medium"]);
      expect(set[2].level).not.toBe("Easy");
      expect(slugs({ [set[0].slug]: day }, day)).toEqual(set.map((x) => x.slug));
    }
  });

  it("changes from day to day and never repeats a solved one until all are done", () => {
    const solved: SolvedDays = {};
    for (let i = 0; i < list.length / DAILY_COUNT; i++) {
      for (const slug of slugs(solved, 20000 + i)) {
        expect(solved).not.toHaveProperty(slug);
        solved[slug] = 20000 + i;
      }
    }
    expect(Object.keys(solved)).toHaveLength(list.length);
    // Everything is solved, so the ones from longest ago come back.
    expect(slugs(solved, 20100).every((s) => solved[s] === 20000)).toBe(true);
  });
});

describe("the warm-up streak", () => {
  it("goes up on a right answer and back to 0 on a wrong one", () => {
    let s = afterSubmit(NO_STREAK, "a", true);
    s = afterSubmit(s, "b", true);
    expect(s).toMatchObject({ current: 2, best: 2 });
    s = afterSubmit(s, "c", false);
    expect(s).toMatchObject({ current: 0, best: 2 });
    // Fixing it starts a new one, and earlier questions count again.
    expect(afterSubmit(afterSubmit(s, "c", true), "a", true).current).toBe(2);
  });

  it("does not go up for sending the same answer twice", () => {
    const s = afterSubmit(NO_STREAK, "a", true);
    expect(afterSubmit(s, "a", true).current).toBe(1);
  });
});
