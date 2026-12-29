"use client";
import { useEffect, useRef, useState } from "react";
import { BookOpen, CircleCheck, Lightbulb } from "lucide-react";
import { starter } from "@/lib/judge/harness";
import { judge } from "@/lib/judge/runner";
import { localDay } from "@/lib/judge/daily";
import { EXAMPLES, LANGUAGES, type CodeProblem, type Language } from "@/lib/judge/types";
import { cn } from "@/lib/utils";
import { Level } from "../level";
import { CodeEditor } from "./code-editor";
import { CaseInput, Results, type Outcome } from "./results";
import { codeProfile, countSubmission } from "./store";

type Tab = "Problem" | "Hint" | "Solution";

/**
 * One coding question, start to finish: read it, write it, run it, submit it.
 *
 * The DSA warm-ups and the daily session both use this, so a question behaves
 * the same wherever you meet it.
 */
export function CodePad({
  problem,
  sourceUrl,
  heading = true,
  after,
  onSolved,
  onSeen,
}: {
  problem: CodeProblem;
  sourceUrl?: string | null;
  /** Off where the page already shows the title. */
  heading?: boolean;
  after?: React.ReactNode;
  /** Every test passed. `helped` says how much was looked at first. */
  onSolved?: (code: string, helped: { hint: boolean; answer: boolean }) => void;
  /** The hint or the solution was opened. */
  onSeen?: (what: "hint" | "answer") => void;
}) {
  const profile = codeProfile.use();
  const language = profile.language;
  const draftKey = `${problem.slug}.${language}`;
  const empty = starter(problem, language);
  const code = profile.drafts[draftKey] ?? empty;

  const [tab, setTab] = useState<Tab>("Problem");
  const [outcome, setOutcome] = useState<Outcome>();
  const [pending, setPending] = useState(false);
  const [backup, setBackup] = useState(false);
  const [resets, setResets] = useState(0);
  const running = useRef<AbortController | null>(null);
  const seen = useRef({ hint: false, answer: false });
  const work = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => () => running.current?.abort(), []);

  const write = (text: string) =>
    codeProfile.set((p) => {
      const drafts = { ...p.drafts };
      if (text === empty) delete drafts[draftKey];
      else drafts[draftKey] = text;
      return { ...p, drafts };
    });

  function stop() {
    running.current?.abort();
    running.current = null;
    setPending(false);
  }

  async function run(mode: "run" | "submit") {
    if (running.current) return;
    const control = (running.current = new AbortController());
    setPending(true);
    setBackup(false);
    setOutcome(undefined);
    // On a phone the results sit below the keyboard.
    requestAnimationFrame(() => results.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    const tests = mode === "run" ? problem.tests.slice(0, EXAMPLES) : problem.tests;
    try {
      const verdict = await judge(problem, language, code, tests, control.signal, () => setBackup(true));
      if (control.signal.aborted) return;
      const next: Outcome = { mode, verdict };
      if (mode === "submit" && verdict.kind === "ran") {
        const passed = verdict.passed === tests.length;
        if (passed && seen.current.answer) next.helped = true;
        else next.streak = countSubmission("dsa-" + problem.slug, passed);
        if (passed) {
          codeProfile.set((p) => ({ ...p, solved: { [problem.slug]: localDay(), ...p.solved } }));
          onSolved?.(code, seen.current);
        }
      }
      setOutcome(next);
    } catch {
      /* Stopped by the person, or they left. */
    } finally {
      if (running.current === control) {
        running.current = null;
        setPending(false);
      }
    }
  }

  function show(next: Tab) {
    setTab(next);
    if (next === "Problem") return;
    const what = next === "Hint" ? "hint" : "answer";
    seen.current[what] = true;
    onSeen?.(what);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <section className="surface min-w-0">
        <div className="flex items-center gap-4 border-b px-4 sm:gap-6">
          {(["Problem", "Hint", "Solution"] as const).map((name, i) => {
            const Icon = [BookOpen, Lightbulb, CircleCheck][i];
            return (
              <button
                type="button"
                key={name}
                onClick={() => show(name)}
                aria-pressed={name === tab}
                className="flex h-12 items-center gap-2 border-b-2 border-transparent text-sm text-muted-foreground hover:text-foreground aria-pressed:border-primary aria-pressed:text-foreground"
              >
                <Icon className="hidden sm:block" size={16} />
                {name}
              </button>
            );
          })}
          <button
            type="button"
            className="ml-auto text-sm font-medium text-primary lg:hidden"
            onClick={() => work.current?.scrollIntoView({ block: "start", behavior: "smooth" })}
          >
            Write code
          </button>
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          {heading && (
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{problem.title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <Level name={problem.level} />
                {problem.topic}
              </div>
            </div>
          )}
          {tab === "Solution" ? (
            <>
              <p className="leading-7">{problem.approach}</p>
              <div>
                <p className="mb-2 text-[13px] font-medium text-muted-foreground">
                  In {LANGUAGES.find((l) => l.id === language)!.label}
                </p>
                <pre className="rounded-lg border bg-background p-4 font-mono text-[13px] leading-6">
                  {problem.solution[language]}
                </pre>
              </div>
            </>
          ) : (
            <>
              <p className="leading-7">{problem.statement}</p>
              {tab === "Hint" && (
                <p className="animate-fade-in rounded-lg border border-medium/30 bg-medium/10 p-4 text-sm leading-6">
                  {problem.hint}
                </p>
              )}
              {problem.tests.slice(0, EXAMPLES).map((test, i) => (
                <div key={i}>
                  <p className="mb-2 text-[13px] font-medium">Example {i + 1}</p>
                  <pre className="whitespace-pre-wrap break-words rounded-lg border bg-background p-3 font-mono text-[13px] leading-6">
                    <CaseInput problem={problem} args={test.args} />
                    {"\n"}
                    <span className="text-muted-foreground">{problem.inPlace ? "becomes " : "answer "}</span>
                    {JSON.stringify(test.expected)}
                  </pre>
                </div>
              ))}
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
                {problem.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              {sourceUrl && (
                <p className="border-t pt-4 text-[13px] text-muted-foreground">
                  A common interview question, in our own words.{" "}
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary hover:underline"
                  >
                    See the original ↗
                  </a>
                </p>
              )}
            </>
          )}
        </div>
      </section>

      <div ref={work} className={cn("min-w-0 scroll-mt-20 space-y-4")}>
        <CodeEditor
          key={draftKey + resets}
          language={language}
          initial={code}
          pending={pending}
          untouched={!code.trim() || code.trim() === empty.trim()}
          onChange={(text) => {
            if (running.current) stop();
            write(text);
          }}
          onLanguage={(id: Language) => {
            setOutcome(undefined);
            codeProfile.set((p) => ({ ...p, language: id }));
          }}
          onReset={() => {
            write(empty);
            setOutcome(undefined);
            setResets((n) => n + 1);
          }}
          onRun={() => run("run")}
          onSubmit={() => run("submit")}
          onStop={stop}
        />
        <div ref={results} className="scroll-mb-24">
          <Results problem={problem} outcome={outcome} pending={pending} backup={backup} after={after} />
        </div>
        <p className="text-[13px] leading-5 text-muted-foreground">
          Your code is run by{" "}
          <a href="https://godbolt.org" target="_blank" rel="noreferrer noopener" className="underline">
            Compiler Explorer
          </a>
          , a free public service, or{" "}
          <a href="https://wandbox.org" target="_blank" rel="noreferrer noopener" className="underline">
            Wandbox
          </a>{" "}
          if that is busy. Only the code is sent, so leave out anything private.
        </p>
      </div>
    </div>
  );
}
