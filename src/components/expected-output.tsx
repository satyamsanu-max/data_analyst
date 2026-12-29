import { mysqlNotesFor } from "@/lib/sql-dialect";

/**
 * What the query is supposed to return, shown BEFORE you write it.
 *
 * A prompt alone leaves the column list to be guessed at — "revenue per
 * category" does not say whether the category comes back, what the measure is
 * called, or how many rows to expect. Grading compares result sets, so a query
 * that is conceptually right and shaped differently is marked wrong, and the
 * feedback arrives only after you submit. Showing the target up front makes the
 * task "produce this" instead.
 *
 * The shape is captured at seed time by running the reference solution, so it
 * cannot drift from the answer the way a hand-written example would.
 *
 * The MySQL notes are a separate component: they are derived from the solution,
 * so they belong with the revealed answer, not in front of an unsolved question.
 */

type Shape = { columns: string[]; rows: unknown[][]; totalRows: number };

function parseShape(json: string | null): Shape | null {
  if (!json) return null;
  try {
    const s = JSON.parse(json) as Shape;
    return Array.isArray(s.columns) && s.columns.length > 0 ? s : null;
  } catch {
    return null;
  }
}

const cell = (v: unknown) =>
  v === null ? <span className="text-muted-foreground/60 italic">NULL</span> : String(v);

export function ExpectedOutput({ expectedShape }: { expectedShape: string | null }) {
  const shape = parseShape(expectedShape);
  if (!shape) return null;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">Expected output</h3>
        <span className="shrink-0 text-xs text-muted-foreground">
          {shape.rows.length} of {shape.totalRows} {shape.totalRows === 1 ? "row" : "rows"}
        </span>
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-secondary/60">
              {shape.columns.map((c) => (
                <th key={c} className="whitespace-nowrap px-3 py-2 text-left font-mono font-medium text-primary">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {shape.rows.map((row, i) => (
              <tr key={i} className="border-t border-border">
                {row.map((v, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-1.5 tabular-nums">
                    {cell(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Match the values and column order. Sort rows when requested.
      </p>
    </div>
  );
}

export function MysqlNotes({ solution }: { solution: string | null }) {
  const notes = mysqlNotesFor(solution);
  if (!solution) return null;
  if (notes.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Runs on MySQL too.</span> The same query works
        in an interview.
      </p>
    );
  }
  return (
    <div className="space-y-3 rounded-md border border-border bg-muted/20 p-3">
      <div className="text-xs font-medium">Writing this in MySQL</div>
      {notes.map((n) => (
        <div key={n.postgres} className="space-y-1">
          <div className="grid gap-2 sm:grid-cols-2">
            {([["Postgres", n.postgres], ["MySQL", n.mysql]] as const).map(([label, code]) => (
              <div key={label}>
                <div className="text-[11px] text-muted-foreground">{label}</div>
                <pre className="overflow-x-auto rounded bg-background px-2 py-1 font-mono text-[11px]">{code}</pre>
              </div>
            ))}
          </div>
          {n.why && <p className="text-[11px] leading-relaxed text-muted-foreground">{n.why}</p>}
        </div>
      ))}
    </div>
  );
}
