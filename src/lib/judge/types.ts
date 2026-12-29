/** The value types a coding problem may take or return, named as in Java and C++. */
export type ValueType =
  | "int"
  | "bool"
  | "string"
  | "int[]"
  | "string[]"
  | "int[][]"
  | "string[][]"
  | "char[][]"
  | "list"
  | "tree"
  | "void";

export type Language = "python" | "cpp" | "java";
export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "python", label: "Python" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
];

export type TestCase = { args: unknown[]; expected: unknown };

export type CodeProblem = {
  /** Also the page address, /dsa/<slug>. */
  slug: string;
  title: string;
  level: "Easy" | "Medium" | "Hard";
  topic: string;
  /** Written for LYFF. The original wording is never copied. */
  statement: string;
  notes: string[];
  hint: string;
  approach: string;
  /** Method the person writes, the same name in every language. */
  fn: string;
  params: [name: string, type: ValueType][];
  returns: ValueType;
  /** Set when the method changes its first argument instead of returning a value. */
  inPlace?: true;
  /** "any": outer order is free. "any-deep": the order inside each group is free too. */
  order?: "any" | "any-deep";
  tests: TestCase[];
  solution: Record<Language, string>;
};

/** The first few tests are the worked examples, and what Run uses. */
export const EXAMPLES = 2;

export type CaseResult = {
  status: "passed" | "wrong" | "error" | "timeout" | "not-run";
  got?: unknown;
  message?: string;
  /** Anything the person printed while this test ran. */
  printed?: string;
};

export type Verdict =
  /** It ran. Every test has a result, even if that result is "not-run". */
  | { kind: "ran"; cases: CaseResult[]; passed: number }
  /** It never started: a compile error, or a crash before the first test. */
  | { kind: "build"; message: string }
  /** The outside runner could not be reached. Never the person's fault. */
  | { kind: "offline"; message: string };
