"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { parseSchema } from "@/lib/sql-schema";
import {
  gradeNumericAction,
  gradeSqlAction,
  practiceSampleAction,
  runSqlAction,
  type SampleTable,
  type SqlRunResult,
} from "@/app/verify-actions";
import { SqlEditor, type InsertColumn } from "./sql-editor";
import { Table2, Terminal } from "lucide-react";
import { Badge, Button } from "./ui";
import { cn } from "@/lib/utils";

type Grid = { columns: string[]; rows: unknown[][]; rowCount: number; truncated: boolean };

export type AnswerPanelProps = {
  questionId: string;
  verification: string; // "sql" | "numeric" | "self"
  /** Called when the app grades the attempt objectively. */
  onGraded?: (correct: boolean, submission: string) => void;
  schema?: string;
  insertRef?: React.MutableRefObject<InsertColumn | null>;
  draftKey?: string;
  /**
   * The exact quantity wanted, e.g. "Probability of winning if you switch".
   * Without this a question like "Should you switch?" gives no clue that the
   * grader is expecting 2/3.
   */
  ask?: string;
};

function ResultGrid({ grid, label }: { grid: Grid; label: string }) {
  if (grid.columns.length === 0) {
    return <p className="text-xs text-muted-foreground">{label}: no columns returned.</p>;
  }
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="stat-label">{label}</span>
        <span className="text-xs text-muted-foreground">
          {grid.rowCount} row{grid.rowCount === 1 ? "" : "s"}
          {grid.truncated && " (showing first few)"}
        </span>
      </div>
      <div className="max-h-64 overflow-auto rounded-md border border-border">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 bg-secondary">
            <tr>
              {grid.columns.map((c, i) => (
                <th key={i} className="whitespace-nowrap px-2 py-1.5 text-left font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row, i) => (
              <tr key={i} className="border-t border-border">
                {row.map((cell, j) => (
                  <td key={j} className="whitespace-nowrap px-2 py-1 tabular-nums">
                    {cell === null || cell === undefined ? (
                      <span className="text-muted-foreground">NULL</span>
                    ) : cell instanceof Date ? (
                      cell.toISOString().slice(0, 10)
                    ) : (
                      String(cell)
                    )}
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

function Verdict({ correct, children }: { correct: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-md border p-3 text-sm",
        correct ? "border-easy/40 bg-easy/10 text-easy" : "border-medium/40 bg-medium/10 text-medium",
      )}
    >
      <span className="mr-2 font-semibold">{correct ? "✓ Correct" : "✗ Not yet"}</span>
      <span className="text-foreground/90">{children}</span>
    </div>
  );
}

// ------------------------------------------------------------------ SQL
/**
 * Tables and columns, one click from the editor.
 *
 * This replaces a dump of the CREATE TABLE script. While writing a query you
 * want to check a column's name and type it, not read constraints.
 */
export function SchemaBrowser({
  schema,
  onInsert,
  reference,
}: {
  schema: string;
  reference: string;
  onInsert: (text: string) => void;
}) {
  const tables = useMemo(() => parseSchema(schema), [schema]);
  const relevant = tables.filter((t) => new RegExp("\\b" + t.name + "\\b", "i").test(reference));
  const [open, setOpen] = useState((relevant[0] ?? tables[0])?.name);
  const [samples, setSamples] = useState<Record<string, SampleTable>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const current = tables.find((t) => t.name === open);
  const sample = samples[open];
  async function loadSamples() {
    setLoading(true);
    setError("");
    try {
      const result = await practiceSampleAction(open);
      if (result) setSamples((prev) => ({ ...prev, [open]: result }));
      else setError("No sample available for this table.");
    } catch {
      setError("Unable to load rows. Try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Table2 size={16} className="text-primary" />
          Schema
        </span>
        <select
          aria-label="Browse database tables"
          className="field max-w-full font-mono text-[13px]"
          value={open}
          onChange={(e) => {
            setOpen(e.target.value);
            setError("");
          }}
        >
          {tables.map((t) => (
            <option key={t.name}>{t.name}</option>
          ))}
        </select>
      </div>
      {relevant.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {relevant.map((t) => (
            <button
              type="button"
              key={t.name}
              onClick={() => {
                setOpen(t.name);
                setError("");
              }}
              aria-pressed={t.name === open}
              className="rounded-md border px-2.5 py-1 font-mono text-xs aria-pressed:border-primary/30 aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
      {current && (
        <div className="mt-2 space-y-2 rounded-md border border-border bg-secondary/30 p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {current.columns.map((c) => (
              <button
                type="button"
                key={c.name}
                onClick={() => onInsert(c.name)}
                title={`Insert ${c.name}`}
                className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs hover:border-primary"
              >
                {c.name} <span className="text-muted-foreground">{c.type}</span>
              </button>
            ))}
          </div>
          {error && <p className="text-sm text-hard">{error}</p>}
          {sample ? (
            <ResultGrid
              grid={{
                columns: sample.columns,
                rows: sample.rows,
                rowCount: sample.rows.length,
                truncated: false,
              }}
              label="Sample rows"
            />
          ) : (
            <button
              type="button"
              onClick={loadSamples}
              disabled={loading}
              className="text-xs text-primary hover:underline disabled:opacity-60"
            >
              {loading ? "Loading rows…" : "Show sample rows"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function SqlWorkspace({ questionId, onGraded, schema, insertRef, draftKey }: AnswerPanelProps) {
  const [sql, setSql] = useState("");
  const [run, setRun] = useState<SqlRunResult | null>(null);
  const [grade, setGrade] = useState<Awaited<ReturnType<typeof gradeSqlAction>> | null>(null);
  const [pending, start] = useTransition();
  const version = useRef(0);
  function submit(check: boolean) {
    const id = ++version.current;
    setRun(null);
    setGrade(null);
    start(async () => {
      try {
        if (check) {
          const g = await gradeSqlAction(questionId, sql);
          if (version.current !== id) return;
          setGrade(g);
          if (g.graded) onGraded?.(g.correct, sql);
        } else {
          const result = await runSqlAction(sql);
          if (version.current === id) setRun(result);
        }
      } catch {
        if (version.current === id)
          setRun({ ok: false, error: "Could not run your query. Check your connection and try again." });
      }
    });
  }
  return (
    <div className="min-w-0 space-y-4">
      <SqlEditor
        dialect="PostgreSQL"
        initial={sql}
        draftKey={draftKey}
        pending={pending}
        empty={!sql.trim()}
        insertRef={insertRef}
        schema={Object.fromEntries(
          parseSchema(schema ?? "").map((t) => [t.name, t.columns.map((c) => c.name)]),
        )}
        onRun={() => submit(false)}
        onSubmit={() => submit(true)}
        onChange={(text) => {
          version.current++;
          setSql(text);
          setGrade(null);
          setRun(null);
          try {
            if (draftKey) sessionStorage.setItem(draftKey, text);
          } catch {
            /* Keep editing in memory. */
          }
        }}
      />
      <div aria-live="polite" className="space-y-3 rounded-lg border p-4">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Terminal size={16} />
          Results
        </h3>
        {!grade && !run && !pending && (
          <p className="text-sm leading-6 text-muted-foreground">
            Run to preview rows. Submit to check your answer and save a correct result.
          </p>
        )}
        {run && !run.ok && (
          <pre className="whitespace-pre-wrap rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            {run.error}
          </pre>
        )}
        {run && run.ok && <ResultGrid grid={run} label="Your result" />}

        {grade && !grade.graded && <p className="text-sm text-muted-foreground">{grade.error}</p>}
        {grade && grade.graded && (
          <div className="space-y-3">
            <Verdict correct={grade.correct}>{grade.feedback}</Verdict>
            {grade.user && <ResultGrid grid={grade.user} label="Your result" />}
            {!grade.correct && grade.expected && <ResultGrid grid={grade.expected} label="Expected result" />}
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------- Numeric
function NumericWorkspace({ questionId, onGraded, ask }: AnswerPanelProps) {
  const [value, setValue] = useState("");
  const [grade, setGrade] = useState<Awaited<ReturnType<typeof gradeNumericAction>> | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      const g = await gradeNumericAction(questionId, value);
      setGrade(g);
      if (g.graded) onGraded?.(g.correct, value);
    });

  return (
    <div className="space-y-3">
      <div>
        <span className="stat-label">Your answer</span>
        {ask && <p className="mt-0.5 text-sm font-medium text-foreground">{ask}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label={ask || "Your answer"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && value.trim() && submit()}
          placeholder="e.g. 1/6, 0.167, 16.7%, 2.5 million"
          className="h-9 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
        />
        <Button size="sm" onClick={submit} disabled={pending || !value.trim()}>
          {pending ? "Checking…" : "Check answer"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Fractions, decimals, percentages and shorthand like &ldquo;2.5m&rdquo; or &ldquo;80 crore&rdquo; are
        accepted.
      </p>

      {grade && !grade.graded && <p className="text-sm text-muted-foreground">{grade.error}</p>}
      {grade && grade.graded && (
        <div className="space-y-2">
          <Verdict correct={grade.correct}>{grade.feedback}</Verdict>
          {grade.note && <p className="text-xs text-muted-foreground">{grade.note}</p>}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- entry
export function AnswerPanel(props: AnswerPanelProps) {
  if (props.verification === "sql") return <SqlWorkspace {...props} />;
  if (props.verification === "numeric") return <NumericWorkspace {...props} />;
  return null;
}

/** Small label showing how a question is graded. */
export function VerificationBadge({ verification }: { verification: string }) {
  if (verification === "sql") {
    return <Badge className="border-easy/30 bg-easy/10 text-easy">auto-graded · SQL</Badge>;
  }
  if (verification === "numeric") {
    return <Badge className="border-easy/30 bg-easy/10 text-easy">auto-graded · answer</Badge>;
  }
  return <Badge>self-graded</Badge>;
}
