import { test } from "vitest";
import assert from "node:assert/strict";
import initSqlJs from "sql.js";
import { query, grade } from "../src/components/warmup/judge.js";
import { problems, plans, byId } from "../src/components/warmup/problems.js";

const SQL = await initSqlJs();
test("all exercises appear in exactly one plan", () => {
  assert.deepEqual(
    plans.flatMap((p) => p.ids).sort((a, b) => a - b),
    problems.map((p) => p.id),
  );
});
for (const p of problems) {
  test(p.title, () => {
    const { result, passed } = grade(SQL, p, p.answer);
    assert.ok(passed && result.values.length);
    assert.ok(query(SQL, p.sources, p.answer, "alternate").values.length);
    assert.ok(grade(SQL, p, "select 1").issue);
  });
}
test("equivalent SQL, whitespace and comments pass", () => {
  assert.ok(
    grade(
      SQL,
      byId(1),
      "-- test\n select artist, count(play_id) plays from streams group by 1 order by 2 desc, 1 limit 3;",
    ).passed,
  );
});
test("hard-coded sample values fail on second dataset", () => {
  assert.ok(
    grade(SQL, byId(16), "SELECT 7 as play_id, 'Shore' as track, 25 as seconds UNION ALL SELECT 9,'Lines',12")
      .alternate,
  );
});
test("wrong order, extra statements and writes are rejected", () => {
  assert.ok(grade(SQL, byId(1), byId(1).answer.replace("DESC", "ASC")).issue);
  for (const text of [
    "DELETE FROM streams",
    "WITH x AS (SELECT 1) DELETE FROM streams",
    "SELECT 1; SELECT 2;",
  ]) {
    assert.throws(() => query(SQL, ["streams"], text));
  }
});
