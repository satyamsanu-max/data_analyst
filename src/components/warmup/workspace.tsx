"use client";
import React, { useEffect, useRef, useState } from "react";
import { Lightbulb, CircleCheck, ChevronLeft, BookOpen, Table2, Terminal } from "lucide-react";
import { tables } from "./data";
import { type Problem, Company } from "./practice";
import { countSubmission } from "../code/store";
import { StreakChip } from "../code/streak";
import { Level } from "../level";
import { SqlEditor, type InsertColumn } from "../sql-editor";

type Grid = { columns: string[]; values: unknown[][] };
type Response = {
  result?: Grid;
  expected?: Grid;
  alternate?: Grid;
  target?: Grid;
  passed?: boolean;
  issue?: string;
  error?: string;
};
type Props = {
  problem: Problem;
  initial: string;
  onChange: (s: string) => void;
  bookmark: React.ReactNode;
  onSolve: () => void;
  next?: number;
  back?: string;
};
function Data({ data, label }: { data: Grid; label: string }) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3 text-[13px] font-medium">
        {label}
        <span className="font-normal text-muted-foreground">{data.values.length} rows</span>
      </div>
      <div className="max-h-56 overflow-auto rounded-lg border">
        <table className="w-full text-left font-mono text-xs">
          <thead className="sticky top-0 bg-secondary">
            <tr>
              {data.columns.map((c, i) => (
                <th key={i} className="px-3 py-2 font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.values.map((row, i) => (
              <tr className="border-t" key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-2">
                    {String(cell ?? "NULL")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export function WarmupEditor({
  problem: p,
  bookmark,
  initial,
  onChange,
  onSolve,
  next,
  back = "#practice",
}: Props) {
  const [sql, change] = useState(initial);
  const [answer, respond] = useState<Response>();
  const [pending, wait] = useState(false);
  const [table, open] = useState(p.sources[0] as keyof typeof tables);
  const input = tables[table];
  const code = useRef<HTMLElement>(null);
  const [expanded, expand] = useState(false);
  const [tab, setTab] = useState("Problem");
  const insert = useRef<InsertColumn | null>(null);
  const stop = useRef<() => void>(() => {});
  const active = useRef(false);
  useEffect(() => () => stop.current(), []);
  function run(mode: "run" | "submit") {
    if (active.current || !sql.trim()) return;
    active.current = true;
    wait(true);
    respond(undefined);
    try {
      const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
      const timeout = setTimeout(
        () => finish({ error: "Query timed out. Check joins and limit the number of rows." }),
        12000,
      );
      stop.current = () => {
        clearTimeout(timeout);
        worker.terminate();
        active.current = false;
      };
      function finish(data: Response) {
        stop.current();
        wait(false);
        respond(data);
        // Only an answer that was marked can move the streak. A query that never
        // ran, or a plain Run, leaves it alone.
        if (mode === "submit" && (data.passed || data.issue)) countSubmission("sql-" + p.id, !!data.passed);
        if (data.passed) onSolve();
      }
      worker.onmessage = (e) => finish(e.data);
      worker.onerror = () => finish({ error: "Could not load SQLite. Check your connection and run again." });
      worker.postMessage({ problem: p, sources: p.sources, sql, mode });
    } catch {
      active.current = false;
      wait(false);
      respond({ error: "SQLite could not start. Try a browser with web worker support." });
    }
  }
  return (
    <div>
      <div className="flex justify-between gap-2">
        <a
          href={back}
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft size={16} />
          Back to problems
        </a>
        <button
          className="mb-5 text-sm font-medium text-primary lg:hidden"
          onClick={() => {
            code.current?.scrollIntoView({ block: "start" });
            code.current?.querySelector<HTMLElement>('[contenteditable="true"]')?.focus();
          }}
        >
          Write SQL
        </button>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <section className="surface min-w-0">
          <div className="flex items-center gap-4 border-b px-4 sm:gap-6">
            {["Problem", "Hint", "Solution"].map((t, i) => {
              const Icon = [BookOpen, Lightbulb, CircleCheck][i];
              return (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  aria-pressed={t === tab}
                  className="flex h-12 items-center gap-2 border-b-2 border-transparent text-sm text-muted-foreground hover:text-foreground aria-pressed:border-primary aria-pressed:text-foreground"
                >
                  <Icon className="hidden sm:block" size={16} />
                  {t}
                </button>
              );
            })}
            <span className="ml-auto">{bookmark}</span>
          </div>
          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{p.title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <Level name={p.level} />
                <Company name={p.company} />
                {p.topic}
              </div>
            </div>
            <p className="leading-7">{p.task}</p>
            {tab !== "Problem" && (
              <div className="rounded-lg border bg-secondary/40 p-4 text-sm leading-6">{p.hint}</div>
            )}
            {tab === "Solution" && (
              <pre className="rounded-lg border bg-background p-4 font-mono text-[13px] leading-6">
                {p.answer}
              </pre>
            )}
            <div className="border-t pt-5">
              <div className="mb-3 flex items-center gap-2 font-medium">
                <Table2 size={17} className="text-primary" />
                Tables
              </div>
              <div className="mb-3 flex gap-2">
                {p.sources.map((s: string) => (
                  <button
                    key={s}
                    aria-pressed={table === s}
                    onClick={() => open(s as keyof typeof tables)}
                    className="rounded-md border px-3 py-1 font-mono text-sm aria-pressed:border-primary/40 aria-pressed:bg-primary/10 aria-pressed:text-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {input.columns.map(([field, type]) => (
                  <button
                    key={field}
                    title={"Insert " + field}
                    className="rounded border px-2 py-1 font-mono text-xs hover:border-primary"
                    onClick={() => {
                      insert.current?.(field);
                      if (innerWidth < 1024) code.current?.scrollIntoView({ block: "start" });
                    }}
                  >
                    {field} <span className="text-muted-foreground">{type.toLowerCase()}</span>
                  </button>
                ))}
              </div>
            </div>
            <button
              className="text-sm font-medium text-primary lg:hidden"
              type="button"
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              {expanded ? "Hide sample data" : "Show sample data"}
            </button>
            <div className={expanded ? "" : "hidden lg:block"}>
              <Data
                data={{ columns: input.columns.map((x) => x[0]), values: input.sample }}
                label="Sample data"
              />
            </div>
          </div>
        </section>
        <section ref={code} className="min-w-0 space-y-4">
          <SqlEditor
            dialect="SQLite"
            initial={initial}
            insertRef={insert}
            empty={!sql.trim()}
            pending={pending}
            onChange={(text) => {
              if (active.current) {
                stop.current();
                wait(false);
              }
              change(text);
              onChange(text);
              respond(undefined);
            }}
            schema={Object.fromEntries(
              p.sources.map((s: keyof typeof tables) => [s, tables[s].columns.map((c) => c[0])]),
            )}
            onRun={() => run("run")}
            onSubmit={() => run("submit")}
          />
          <div aria-live="polite" className="surface space-y-4 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Terminal size={16} />
              Results
              <StreakChip className="ml-auto text-[13px]" />
            </div>
            {!answer && !pending && (
              <p className="text-sm leading-6 text-muted-foreground">
                Run your query to inspect the rows. Submit to check your answer on two datasets: a right one adds to your streak, a wrong one sets it back to 0.
              </p>
            )}
            {answer?.error && <p className="break-words font-mono text-sm text-hard">{answer.error}</p>}
            {answer?.issue && <p className="text-sm leading-6 text-medium">{answer.issue}</p>}
            {answer?.passed && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-medium text-easy">
                  <CircleCheck size={18} />
                  Both datasets passed
                </span>
                <a className="cta" href={next ? "#sql-" + next : back}>
                  {next ? "Next problem" : "Finish practice"}
                </a>
              </div>
            )}
            {answer?.result && (
              <Data
                data={answer.alternate ?? answer.result}
                label={answer.alternate ? "Your result on dataset 2" : "Your result"}
              />
            )}
            {answer?.expected && !answer.passed && (
              <Data data={answer.target ?? answer.expected} label="Expected result" />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
