import { program, verdict, type RawRun } from "./harness";
import type { CodeProblem, Language, TestCase, Verdict } from "./types";

/**
 * Where submitted code runs.
 *
 * Never on our own server: running strangers' programs next to the database is
 * how sites get taken over. The browser sends the program straight to a public
 * compiler service with its own sandbox, and nothing about the person goes with
 * it. Compiler Explorer answers in a second or two. Wandbox is slower and is
 * only asked when the first one cannot answer.
 */
const EXPLORER: Record<Language, { compiler: string; lang: string; flags: string }> = {
  python: { compiler: "python312", lang: "python", flags: "" },
  cpp: { compiler: "g143", lang: "c++", flags: "-O1 -std=c++20 -Werror=return-type -D_GLIBCXX_ASSERTIONS" },
  java: { compiler: "java2502", lang: "java", flags: "-Xlint:none" },
};
const WANDBOX: Record<Language, { compiler: string; flags: string }> = {
  python: { compiler: "cpython-3.12.16", flags: "" },
  cpp: { compiler: "gcc-13.2.0", flags: "-O1\n-std=c++20\n-Werror=return-type\n-D_GLIBCXX_ASSERTIONS" },
  java: { compiler: "openjdk-jdk-22+36", flags: "" },
};

async function post(url: string, body: unknown, seconds: number, signal?: AbortSignal) {
  const limit = AbortSignal.timeout(seconds * 1000);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    referrerPolicy: "no-referrer",
    credentials: "omit",
    signal: signal ? AbortSignal.any([signal, limit]) : limit,
  });
  if (!res.ok) throw new Error(`The runner answered ${res.status}`);
  return res.json();
}

type Lines = { text: string }[] | undefined;
const text = (lines: Lines) => (lines ?? []).map((l) => l.text).join("\n");

async function explorer(language: Language, source: string, signal?: AbortSignal): Promise<RawRun> {
  const { compiler, lang, flags } = EXPLORER[language];
  const r = await post(
    `https://godbolt.org/api/compiler/${compiler}/compile`,
    {
      source,
      lang,
      allowStoreCodeDebug: false,
      options: {
        userArguments: flags,
        compilerOptions: { executorRequest: true },
        filters: { execute: true },
        executeParameters: { args: [], stdin: "" },
      },
    },
    40,
    signal,
  );
  if (r.didExecute) return { stdout: text(r.stdout), stderr: text(r.stderr), timedOut: r.timedOut };
  const build = text(r.buildResult?.stderr) || text(r.buildResult?.stdout);
  // No program and no reason is the service having trouble, not a mistake in the code.
  if (!r.buildResult || r.buildResult.code === 0 || r.buildResult.timedOut || !/error/i.test(build))
    throw new Error("The runner could not start the program");
  return { stdout: "", stderr: "", compileError: build };
}

async function wandbox(language: Language, source: string, signal?: AbortSignal): Promise<RawRun> {
  const { compiler, flags } = WANDBOX[language];
  const r = await post(
    "https://wandbox.org/api/compile.json",
    { compiler, code: source, "compiler-option-raw": flags, stdin: "", save: false },
    45,
    signal,
  );
  if (!r.program_output && /error/i.test(r.compiler_error ?? ""))
    return { stdout: "", stderr: "", compileError: r.compiler_error };
  if (r.status === undefined && !r.signal) throw new Error("The runner gave no answer");
  return { stdout: r.program_output ?? "", stderr: [r.program_error, r.signal].filter(Boolean).join("\n") };
}

export const SERVICES = { explorer, wandbox };

export async function judge(
  p: CodeProblem,
  language: Language,
  code: string,
  tests: TestCase[],
  signal?: AbortSignal,
  /** The quick service failed, so this is going to take longer. */
  onBackup?: () => void,
): Promise<Verdict> {
  const source = program(p, language, code, tests);
  for (const run of [explorer, wandbox]) {
    try {
      return verdict(p, language, tests, await run(language, source, signal));
    } catch (e) {
      if (signal?.aborted) throw e;
      if (run === explorer) onBackup?.();
    }
  }
  return {
    kind: "offline",
    message: "The code runner isn't answering right now. Your code is saved here, so try again in a minute.",
  };
}
