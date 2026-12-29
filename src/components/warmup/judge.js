import { tables } from "./data.js";

export function query(SQL, sources, sql, fixture = "sample") {
  if (!/^\s*\b(SELECT|WITH)\b/i.test(sql.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, "")))
    throw Error("Write a single query starting with SELECT or WITH.");
  const db = new SQL.Database();
  try {
    for (const name of sources) {
      const data = tables[name];
      db.run("CREATE TABLE " + name + "(" + data.columns.map((c) => c.join(" ")).join(", ") + ")");
      const insert = db.prepare(
        "INSERT INTO " + name + " VALUES (" + data.columns.map(() => "?").join(",") + ")",
      );
      for (const row of data[fixture]) insert.run(row);
      insert.free();
    }
    db.run("PRAGMA query_only=ON");
    let result;
    for (const stmt of db.iterateStatements(sql)) {
      if (result) throw Error("Run one SELECT query at a time.");
      const columns = stmt.getColumnNames();
      const values = [];
      while (stmt.step()) {
        if (values.length === 500) throw Error("More than 500 rows. Add a LIMIT or narrow your query.");
        values.push(stmt.get());
      }
      result = { columns, values };
    }
    if (!result) throw Error("Write a SELECT query to get started.");
    return result;
  } finally {
    db.close();
  }
}

export function compare(actual, expected) {
  if (
    actual.columns.length !== expected.columns.length ||
    actual.columns.some((x, i) => x.toLowerCase() !== expected.columns[i].toLowerCase())
  )
    return "Use these column names in order: " + expected.columns.join(", ") + ". Try an AS alias.";
  if (actual.values.length !== expected.values.length)
    return "Expected " + expected.values.length + " rows and received " + actual.values.length + ".";
  for (const [i, row] of actual.values.entries()) {
    for (const [j, v] of row.entries()) {
      const target = expected.values[i][j];
      if (typeof v === "number" && typeof target === "number" && Math.abs(target - v) < 1e-7) continue;
      if (v !== target) return "Check " + expected.columns[j] + " in row " + (i + 1) + " and the sort order.";
    }
  }
  return null;
}
export function grade(SQL, problem, sql) {
  const result = query(SQL, problem.sources, sql);
  const expected = query(SQL, problem.sources, problem.answer);
  const issue = compare(result, expected);
  if (issue) return { result, expected, issue };
  const alternate = query(SQL, problem.sources, sql, "alternate");
  const target = query(SQL, problem.sources, problem.answer, "alternate");
  if (compare(alternate, target))
    return {
      result,
      expected,
      issue: "The sample matches. Check ties, filters and ordering on a different dataset.",
      alternate,
      target,
    };
  return { result, expected, passed: true };
}
