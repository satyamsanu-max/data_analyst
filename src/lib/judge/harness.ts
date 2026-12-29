import type { CaseResult, CodeProblem, Language, TestCase, ValueType, Verdict } from "./types";

/**
 * Turns "a method" into "a program".
 *
 * The person writes one method. This wraps it with the test inputs and a small
 * main that calls it once per test and prints a marked line for each result, so
 * a whole submission is one compile and one run however many tests there are.
 */

const MARK = "@@lyff:";
/** One test may take this long. An endless loop should not hold anyone up. */
const TEST_SECONDS = 4;

const TYPES: Record<Language, Record<ValueType, string>> = {
  python: {
    int: "int",
    bool: "bool",
    string: "str",
    "int[]": "List[int]",
    "string[]": "List[str]",
    "int[][]": "List[List[int]]",
    "string[][]": "List[List[str]]",
    "char[][]": "List[List[str]]",
    list: "Optional[ListNode]",
    tree: "Optional[TreeNode]",
    void: "None",
  },
  cpp: {
    int: "int",
    bool: "bool",
    string: "string",
    "int[]": "vector<int>",
    "string[]": "vector<string>",
    "int[][]": "vector<vector<int>>",
    "string[][]": "vector<vector<string>>",
    "char[][]": "vector<vector<char>>",
    list: "ListNode*",
    tree: "TreeNode*",
    void: "void",
  },
  java: {
    int: "int",
    bool: "boolean",
    string: "String",
    "int[]": "int[]",
    "string[]": "String[]",
    "int[][]": "int[][]",
    "string[][]": "List<List<String>>",
    "char[][]": "char[][]",
    list: "ListNode",
    tree: "TreeNode",
    void: "void",
  },
};
/** Java returns nested results as lists, because their sizes are not known up front. */
const javaReturn = (t: ValueType) => (t === "int[][]" ? "List<List<Integer>>" : TYPES.java[t]);

const NODE_NOTES: Record<Language, { list: string; tree: string }> = {
  python: {
    list: "# ListNode has .val and .next\n",
    tree: "# TreeNode has .val, .left and .right\n",
  },
  cpp: {
    list: "// ListNode has val and next\n",
    tree: "// TreeNode has val, left and right\n",
  },
  java: {
    list: "// ListNode has val and next\n",
    tree: "// TreeNode has val, left and right\n",
  },
};

/** The code a person starts from. */
export function starter(p: CodeProblem, language: Language): string {
  const used = [p.returns, ...p.params.map(([, t]) => t)];
  const notes =
    (used.includes("list") ? NODE_NOTES[language].list : "") +
    (used.includes("tree") ? NODE_NOTES[language].tree : "");
  const type = TYPES[language];
  if (language === "python") {
    const params = p.params.map(([n, t]) => `${n}: ${type[t]}`).join(", ");
    return `${notes}class Solution:\n    def ${p.fn}(self, ${params}) -> ${type[p.returns]}:\n        # Write your code here\n        pass\n`;
  }
  if (language === "cpp") {
    const byRef = (t: ValueType) => type[t].startsWith("vector") || t === "string";
    const params = p.params.map(([n, t]) => `${type[t]}${byRef(t) ? "&" : ""} ${n}`).join(", ");
    return `${notes}class Solution {\npublic:\n    ${type[p.returns]} ${p.fn}(${params}) {\n        // Write your code here\n    }\n};\n`;
  }
  const params = p.params.map(([n, t]) => `${type[t]} ${n}`).join(", ");
  return `${notes}class Solution {\n    public ${javaReturn(p.returns)} ${p.fn}(${params}) {\n        // Write your code here\n    }\n}\n`;
}

const str = (s: unknown) => JSON.stringify(String(s));
const join = (v: unknown, f: (x: never) => string) => (v as never[]).map(f).join(",");

function cppValue(v: unknown, t: ValueType): string {
  switch (t) {
    case "int":
    case "bool":
      return String(v);
    case "string":
      return `string(${str(v)})`;
    case "int[]":
      return `vector<int>{${join(v, String)}}`;
    case "string[]":
      return `vector<string>{${join(v, str)}}`;
    case "int[][]":
      return `vector<vector<int>>{${join(v, (r) => cppValue(r, "int[]"))}}`;
    case "string[][]":
      return `vector<vector<string>>{${join(v, (r) => cppValue(r, "string[]"))}}`;
    case "char[][]":
      return `vector<vector<char>>{${join(v, (r) => `vector<char>{${join(r, (c) => `'${c}'`)}}`)}}`;
    case "list":
      return `lyff::list({${join(v, String)}})`;
    case "tree":
      return `lyff::tree({${join(v, (x) => (x === null ? "INT_MIN" : String(x)))}})`;
    case "void":
      return "";
  }
}

function javaValue(v: unknown, t: ValueType): string {
  switch (t) {
    case "int":
    case "bool":
      return String(v);
    case "string":
      return str(v);
    case "int[]":
      return `new int[]{${join(v, String)}}`;
    case "string[]":
      return `new String[]{${join(v, str)}}`;
    case "int[][]":
      return `new int[][]{${join(v, (r) => `{${join(r, String)}}`)}}`;
    case "string[][]":
      return `List.of(${join(v, (r) => `List.of(${join(r, str)})`)})`;
    case "char[][]":
      return `new char[][]{${join(v, (r) => `{${join(r, (c) => `'${c}'`)}}`)}}`;
    case "list":
      return `Main.list(new int[]{${join(v, String)}})`;
    case "tree":
      return `Main.tree(new Integer[]{${join(v, String)}})`;
    case "void":
      return "";
  }
}

const PY_PRELUDE = `
from typing import *
import collections, heapq, math, bisect, itertools, functools, string, re, sys
from collections import *
from functools import lru_cache, cache, reduce
from heapq import heappush, heappop, heapify
from bisect import bisect_left, bisect_right
from math import inf
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
sys.setrecursionlimit(20000)
`;

function python(p: CodeProblem, code: string, tests: TestCase[]): string {
  const cases = JSON.stringify(tests.map((t) => t.args));
  const wrap = p.params.map(([, t]) => (t === "list" || t === "tree" ? t : ""));
  return `exec(${JSON.stringify(PY_PRELUDE)})
${code}

def _lyff_main():
    import json, os, signal, sys, traceback
    lines = ${code.split("\n").length + 1}
    out = sys.stdout
    def say(kind, text=""):
        out.write("\\n${MARK}" + kind + " " + text + "\\n")
        out.flush()
    def to_list(values):
        head = None
        for v in reversed(values):
            head = ListNode(v, head)
        return head
    def to_tree(values):
        if not values:
            return None
        nodes = [None if v is None else TreeNode(v) for v in values]
        kids = iter(nodes[1:])
        for n in nodes:
            if n:
                n.left = next(kids, None)
                n.right = next(kids, None)
        return nodes[0]
    def plain(v, kind):
        if kind == "list":
            r = []
            while v is not None and len(r) < 10000:
                r.append(v.val)
                v = v.next
            return r
        if kind == "tree":
            r, row = [], [v]
            while any(row) and len(r) < 10000:
                r += [n.val if n else None for n in row]
                row = [k for n in row if n for k in (n.left, n.right)]
            while r and r[-1] is None:
                r.pop()
            return r
        return v
    def loose(v):
        if isinstance(v, (set, frozenset, tuple, deque)) or type(v).__name__ in ("dict_values", "dict_keys"):
            return list(v)
        return str(v)
    def late(*_):
        say("T")
        os._exit(0)
    signal.signal(signal.SIGALRM, late)
    kinds = ${JSON.stringify(wrap)}
    for i, args in enumerate(json.loads(${JSON.stringify(cases)})):
        args = [to_list(a) if k == "list" else to_tree(a) if k == "tree" else a for a, k in zip(args, kinds)]
        say("B", str(i))
        signal.alarm(${TEST_SECONDS})
        try:
            got = Solution().${p.fn}(*args)
            say("R", json.dumps(plain(${p.inPlace ? "args[0]" : "got"}, "${p.returns}"), default=loose))
        except BaseException as e:
            at = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == __file__ and f.lineno <= lines]
            note = type(e).__name__ + (": " + str(e) if str(e) else "") + (" (line %d)" % (at[-1] - 1) if at else "")
            say("X", json.dumps(note))
        signal.alarm(0)
_lyff_main()
`;
}

const CPP_PRELUDE = `#include <bits/stdc++.h>
#include <unistd.h>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int x = 0, ListNode* n = nullptr) : val(x), next(n) {} };
struct TreeNode { int val; TreeNode *left, *right; TreeNode(int x = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(x), left(l), right(r) {} };
#line 1 "solution.cpp"
`;
const CPP_TOOLS = `
#line 1 "runner.cpp"
namespace lyff {
ListNode* list(vector<int> v) { ListNode* h = nullptr; for (int i = (int)v.size() - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
TreeNode* tree(vector<int> v) {
  if (v.empty()) return nullptr;
  vector<TreeNode*> n;
  for (int x : v) n.push_back(x == INT_MIN ? nullptr : new TreeNode(x));
  size_t k = 1;
  for (size_t i = 0; i < n.size(); i++) if (n[i]) { if (k < n.size()) n[i]->left = n[k++]; if (k < n.size()) n[i]->right = n[k++]; }
  return n[0];
}
string show(int v) { return to_string(v); }
string show(long long v) { return to_string(v); }
string show(bool v) { return v ? "true" : "false"; }
string show(const string& s) {
  string o = "\\"";
  for (unsigned char c : s) { if (c == '"' || c == '\\\\') { o += '\\\\'; o += c; } else if (c < 32 || c > 126) { char b[8]; snprintf(b, 8, "\\\\u%04x", c); o += b; } else o += c; }
  return o + "\\"";
}
string show(char c) { return show(string(1, c)); }
string show(ListNode* n) { string o = "["; for (int i = 0; n && i < 10000; i++, n = n->next) { if (i) o += ","; o += to_string(n->val); } return o + "]"; }
string show(TreeNode* t) {
  vector<string> r; queue<TreeNode*> q; q.push(t);
  while (!q.empty() && r.size() < 10000) { TreeNode* n = q.front(); q.pop(); r.push_back(n ? to_string(n->val) : "null"); if (n) { q.push(n->left); q.push(n->right); } }
  while (!r.empty() && r.back() == "null") r.pop_back();
  string o = "["; for (size_t i = 0; i < r.size(); i++) { if (i) o += ","; o += r[i]; } return o + "]";
}
template <class T> string show(const vector<T>& v) { string o = "["; for (size_t i = 0; i < v.size(); i++) { if (i) o += ","; o += show(v[i]); } return o + "]"; }
void say(const char* kind, const string& text) { cout << "\\n${MARK}" << kind << " " << text << endl; }
void late(int) { const char m[] = "\\n${MARK}T \\n"; ssize_t n = write(1, m, sizeof m - 1); (void)n; _exit(0); }
template <class F> void test(int i, F run) {
  say("B", to_string(i));
  alarm(${TEST_SECONDS});
  try { say("R", run()); }
  catch (const exception& e) { say("X", show(string(e.what()))); }
  catch (...) { say("X", "\\"Threw an exception\\""); }
  alarm(0);
}
}
`;

function cpp(p: CodeProblem, code: string, tests: TestCase[]): string {
  const calls = tests.map((t, i) => {
    const vars = p.params.map(([, type], k) => `auto a${k} = ${cppValue(t.args[k], type)};`).join(" ");
    const call = `Solution().${p.fn}(${p.params.map((_, k) => `a${k}`).join(", ")})`;
    return `  lyff::test(${i}, [] { ${vars} ${p.inPlace ? `${call}; return lyff::show(a0);` : `return lyff::show(${call});`} });`;
  });
  return `${CPP_PRELUDE}${code}\n${CPP_TOOLS}int main() {\n  signal(SIGALRM, lyff::late);\n${calls.join("\n")}\n}\n`;
}

const JAVA_PRELUDE =
  "import java.util.*; import java.util.function.*; import java.util.stream.*; import java.math.*;\n";
const JAVA_TOOLS = `
class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }
class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }
class Main {
  interface Case { Object run() throws Throwable; }
  static ListNode list(int[] v) { ListNode h = null; for (int i = v.length - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
  static TreeNode tree(Integer[] v) {
    if (v.length == 0) return null;
    TreeNode[] n = new TreeNode[v.length];
    for (int i = 0; i < v.length; i++) n[i] = v[i] == null ? null : new TreeNode(v[i]);
    int k = 1;
    for (TreeNode t : n) if (t != null) { if (k < n.length) t.left = n[k++]; if (k < n.length) t.right = n[k++]; }
    return n[0];
  }
  static String text(String s) {
    StringBuilder o = new StringBuilder("\\"");
    for (char c : s.toCharArray()) { if (c == '"' || c == '\\\\') o.append('\\\\').append(c); else if (c < 32 || c > 126) o.append('\\\\').append(String.format("u%04x", (int) c)); else o.append(c); }
    return o.append('"').toString();
  }
  static String join(List<String> parts) { return "[" + String.join(",", parts) + "]"; }
  static String show(Object v) {
    if (v == null) return "null";
    if (v instanceof String || v instanceof Character) return text(v.toString());
    List<String> r = new ArrayList<>();
    if (v instanceof ListNode) { ListNode n = (ListNode) v; while (n != null && r.size() < 10000) { r.add("" + n.val); n = n.next; } return join(r); }
    if (v instanceof TreeNode) {
      Deque<Optional<TreeNode>> q = new ArrayDeque<>(); q.add(Optional.of((TreeNode) v));
      while (!q.isEmpty() && r.size() < 10000) { TreeNode n = q.poll().orElse(null); r.add(n == null ? "null" : "" + n.val); if (n != null) { q.add(Optional.ofNullable(n.left)); q.add(Optional.ofNullable(n.right)); } }
      while (!r.isEmpty() && r.get(r.size() - 1).equals("null")) r.remove(r.size() - 1);
      return join(r);
    }
    if (v instanceof Iterable) { for (Object x : (Iterable<?>) v) r.add(show(x)); return join(r); }
    if (v.getClass().isArray()) { for (int i = 0; i < java.lang.reflect.Array.getLength(v); i++) r.add(show(java.lang.reflect.Array.get(v, i))); return join(r); }
    return v.toString();
  }
  static void say(String kind, String text) { System.out.println("\\n${MARK}" + kind + " " + text); System.out.flush(); }
  static void test(int i, Case c) throws InterruptedException {
    say("B", "" + i);
    Thread t = new Thread(null, () -> {
      try { say("R", show(c.run())); }
      catch (Throwable e) {
        String at = "";
        for (StackTraceElement f : e.getStackTrace()) if (f.getClassName().startsWith("Solution")) { at = " (line " + (f.getLineNumber() - 1) + ")"; break; }
        say("X", text(e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage()) + at));
      }
    }, "test", 16L << 20);
    t.setDaemon(true); t.start(); t.join(${TEST_SECONDS * 1000});
    if (t.isAlive()) { say("T", ""); Runtime.getRuntime().halt(0); }
  }
`;

function java(p: CodeProblem, code: string, tests: TestCase[]): string {
  const empty = p.returns === "list" || p.returns === "tree";
  const cases = tests.map((t, i) => {
    const vars = p.params
      .map(([, type], k) => `${TYPES.java[type]} a${k} = ${javaValue(t.args[k], type)};`)
      .join(" ");
    const call = `new Solution().${p.fn}(${p.params.map((_, k) => `a${k}`).join(", ")})`;
    const body = p.inPlace
      ? `${call}; return a0;`
      : empty
        ? `Object r = ${call}; return r == null ? new int[0] : r;`
        : `return ${call};`;
    return `  static Object t${i}() { ${vars} ${body} }`;
  });
  const calls = tests.map((_, i) => `    test(${i}, Main::t${i});`);
  // A second public class in one file is an error, and habit makes people write it.
  const source = code.replace(/\bpublic\s+class\s+Solution\b/, "class Solution");
  return `${JAVA_PRELUDE}${source}\n${JAVA_TOOLS}${cases.join("\n")}\n  public static void main(String[] args) throws Exception {\n${calls.join("\n")}\n    Runtime.getRuntime().halt(0);\n  }\n}\n`;
}

/** The complete program to compile and run. */
export function program(p: CodeProblem, language: Language, code: string, tests: TestCase[]): string {
  return { python, cpp, java }[language](p, code, tests);
}

/** Arguments the way the page shows them: nums = [2,7], target = 9. */
export const showValue = (v: unknown) => JSON.stringify(v) ?? "nothing";

function canonical(v: unknown, order: CodeProblem["order"]): string {
  if (!order || !Array.isArray(v)) return JSON.stringify(v);
  const inner = v.map((x) =>
    order === "any-deep" && Array.isArray(x)
      ? JSON.stringify(x.map((y) => JSON.stringify(y)).sort())
      : JSON.stringify(x),
  );
  return JSON.stringify(inner.sort());
}
export const matches = (p: CodeProblem, got: unknown, expected: unknown) =>
  canonical(got, p.order) === canonical(expected, p.order);

/** What came back from whichever service ran the program. */
export type RawRun = {
  stdout: string;
  stderr: string;
  /** Set only when the compiler refused it. */
  compileError?: string;
  timedOut?: boolean;
};

const clean = (s: string) => s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");

/** Compiler output with our own wrapping taken out, so line numbers match the editor. */
export function tidyError(raw: string, language: Language): string {
  let lines = clean(raw).split("\n");
  if (language === "python") {
    // Only what follows the last frame in the person's own file is useful.
    const from = lines.findLastIndex((l) => /^\s*File "/.test(l));
    lines = lines
      .slice(Math.max(from, 0))
      .map((l) => l.replace(/^\s*File ".*?", line (\d+).*$/, (_, n) => `Line ${Number(n) - 1}`));
  } else if (language === "java") {
    lines = lines.map((l) => l.replace(/^\S*?:(\d+): /, (_, n) => `Line ${Number(n) - 1}: `));
  } else {
    lines = lines
      .map((l) => l.replace(/^\S*?:(\d+):(\d+): /, "Line $1: "))
      .filter((l) => !/^\S+: In (member )?function|^cc1plus:/.test(l))
      .map((l) => l.replace(/ \[-Werror=\S+\]$/, ""));
    const first = lines.findIndex((l) => /error/i.test(l));
    if (first > 0) lines = lines.slice(first);
  }
  return lines.join("\n").trim().split("\n").slice(0, 14).join("\n");
}

/** Read the marked lines back into one result per test. */
export function verdict(p: CodeProblem, language: Language, tests: TestCase[], run: RawRun): Verdict {
  if (run.compileError) return { kind: "build", message: tidyError(run.compileError, language) };

  const cases: CaseResult[] = tests.map(() => ({ status: "not-run" }));
  const printed: string[][] = tests.map(() => []);
  let at = -1;
  let open = false;
  for (const line of run.stdout.split("\n")) {
    if (!line.startsWith(MARK)) {
      if (at >= 0 && at < tests.length) printed[at].push(line);
      continue;
    }
    const kind = line[MARK.length];
    const text = line.slice(MARK.length + 2);
    if (kind === "B") {
      at = Number(text);
      open = true;
    } else if (open && cases[at]) {
      open = false;
      if (kind === "T")
        cases[at] = { status: "timeout", message: `Still running after ${TEST_SECONDS} seconds` };
      else {
        let value: unknown;
        try {
          value = JSON.parse(text);
        } catch {
          value = text;
        }
        if (kind === "X") cases[at] = { status: "error", message: String(value) };
        else cases[at] = { status: matches(p, value, tests[at].expected) ? "passed" : "wrong", got: value };
      }
    }
  }
  if (at < 0) {
    return run.timedOut
      ? { kind: "build", message: "Your code was still running before the first test began." }
      : {
          kind: "build",
          message: tidyError(run.stderr, language) || "Your code stopped before the first test.",
        };
  }
  if (open && cases[at]) {
    // It started this test and never came back: a crash took the whole program down.
    cases[at] = run.timedOut
      ? { status: "timeout", message: "Took too long" }
      : { status: "error", message: crash(run.stderr) };
  }
  cases.forEach((c, i) => {
    const text = printed[i].join("\n").trim();
    if (text) c.printed = text.slice(0, 2000);
  });
  return { kind: "ran", cases, passed: cases.filter((c) => c.status === "passed").length };
}

function crash(stderr: string): string {
  const text = clean(stderr);
  const assertion = text.match(/Assertion '(.+?)' failed/)?.[1];
  if (assertion?.includes("size()")) return "Crashed: read past the end of a vector";
  if (assertion) return "Crashed: " + assertion;
  if (/SIGSEGV|Segmentation/i.test(text))
    return "Crashed: used memory it should not (a null pointer, or recursion that never ends)";
  if (/SIGFPE/.test(text)) return "Crashed: divided by zero";
  if (/SIGKILL/.test(text)) return "Crashed: used too much memory";
  return "Crashed before finishing";
}
