/**
 * Runs every reference solution through the real compiler services, in all three
 * languages, and checks that each one passes every test. Not part of `npm test`,
 * because it needs the internet and asks a free public service to do real work.
 *
 *   npx tsx scripts/verify-code-problems.ts [explorer|wandbox] [python,cpp,java] [slug,slug]
 */
import { program, verdict } from "../src/lib/judge/harness";
import { CODE_PROBLEMS } from "../src/lib/judge/problems";
import { SERVICES } from "../src/lib/judge/runner";
import type { Language } from "../src/lib/judge/types";

const [service = "explorer", languages = "python,cpp,java", only = ""] = process.argv.slice(2);
const jobs = CODE_PROBLEMS.filter((p) => !only || only.split(",").includes(p.slug)).flatMap((p) =>
  (languages.split(",") as Language[]).map((language) => ({ p, language })),
);
let bad = 0;
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { p, language } = job;
    const name = `${p.slug} · ${language}`;
    try {
      const run = await SERVICES[service as keyof typeof SERVICES](
        language,
        program(p, language, p.solution[language], p.tests),
      );
      const v = verdict(p, language, p.tests, run);
      if (v.kind === "ran" && v.passed === p.tests.length) continue;
      bad++;
      console.log("FAIL", name, JSON.stringify(v).slice(0, 700));
    } catch (e) {
      bad++;
      console.log("FAIL", name, String(e));
    }
  }
}
async function main() {
  const total = jobs.length;
  // Four at a time is quick enough and polite to a free service.
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`${total - bad} of ${total} solutions pass on ${service}`);
  process.exit(bad ? 1 : 0);
}
void main();
