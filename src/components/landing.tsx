import { unstable_cache } from "next/cache";
import { ArrowRight, Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { CURRENT_QUESTIONS } from "@/lib/retired";
import { cn } from "@/lib/utils";
import { LandingHero } from "./landing-hero";
import { PublicHeader } from "./public-header";
import { ContactTeam, SupportDeveloper } from "./support-contact";
import { LinkButton } from "./ui";
import { Warmup } from "./warmup/practice";

/** Kept for an hour: a visitor should not wait for a sleeping database to wake. */
const questionCount = unstable_cache(
  () => prisma.question.count({ where: CURRENT_QUESTIONS }),
  ["landing-question-count"],
  { revalidate: 3600 },
);

/**
 * The signed-out front page.
 *
 * What LYFF is and who it is for comes first. The SQL warm-ups follow as proof
 * you can try, because on their own they made the whole app look like a SQL
 * site. The warm-ups also own the page's #links, so they decide when to show
 * the introduction and when to step aside for a problem.
 */
export async function Landing() {
  const count = await questionCount();
  const rounded = count >= 100 ? (Math.floor(count / 100) * 100).toLocaleString("en-US") + "+" : "";
  return (
    <>
      <PublicHeader />
      <main className="wrap pb-14 pt-5 sm:pt-7">
        <Warmup questions={rounded} intro={<LandingHero questions={rounded} />} outro={<Outro />} />
      </main>
      <footer className="border-t">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-7 text-sm text-muted-foreground">
          <span>LYFF · Late Your Fate Forward</span>
          <span className="flex gap-5">
            <a href="/support#support" className="hover:text-foreground">
              Support the developer
            </a>
            <a className="hover:text-foreground" href="/support#contact">
              Contact
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}

function Outro() {
  return (
    <>
      <section className="py-14 sm:py-20">
        <h2 className="text-[28px] font-semibold tracking-[-.035em]">What makes LYFF different</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Point
            title="It fits the time you have"
            body="Say 90 minutes or three hours. The day's set is built to finish inside it."
          >
            <SessionStrip />
          </Point>
          <Point
            title="Every day is a new set"
            body="Solve a question and it leaves for good. Miss one and it comes back until you have it."
          >
            <Rotation />
          </Point>
          <Point
            title="Your answers get checked"
            body="Queries run on a real database and numbers are marked for you. Open questions come with a full answer to compare against."
          >
            <Checked />
          </Point>
          <Point
            title="Weak topics come first"
            body="Every answer updates how well you know a topic, and that decides what tomorrow brings."
          >
            <Weakest />
          </Point>
        </div>
        <LinkButton size="lg" href="/signup" className="mt-8">
          Create your free account
        </LinkButton>
      </section>
      <div className="space-y-5">
        <SupportDeveloper />
        <ContactTeam />
      </div>
    </>
  );
}

function Point({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface flex flex-col p-6">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {/* A picture of the feature, not content of its own. */}
      <div className="mt-6 flex flex-1 flex-col justify-end" aria-hidden>
        {children}
      </div>
    </div>
  );
}

function SessionStrip() {
  const parts = [
    { minutes: 10, done: true },
    { minutes: 20, done: true },
    { minutes: 15, done: false },
    { minutes: 25, done: false },
    { minutes: 20, done: false },
  ];
  return (
    <>
      <div className="flex gap-1">
        {parts.map((p, i) => (
          <span
            key={i}
            style={{ flexGrow: p.minutes }}
            className={cn("h-2 basis-0 rounded-full", p.done ? "bg-easy" : "bg-muted-foreground/25")}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground">
        <span>2 of 5 done</span>
        <span>60 of 90 min left</span>
      </div>
    </>
  );
}

function Rotation() {
  return (
    <div className="space-y-1.5 text-sm">
      <p className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-muted-foreground">
        <Check className="size-4 text-easy" />
        <span className="flex-1 line-through">Median salary by department</span>
        <span className="text-xs">solved</span>
      </p>
      <p className="flex items-center gap-2 rounded-md border border-primary/40 bg-primary/5 px-3 py-2">
        <ArrowRight className="size-4 text-primary" />
        <span className="flex-1">Second-highest order per customer</span>
        <span className="text-xs text-muted-foreground">new tomorrow</span>
      </p>
    </div>
  );
}

function Checked() {
  const rows = [
    ["Books", "412"],
    ["Games", "388"],
  ];
  return (
    <div className="overflow-hidden rounded-md border border-border text-sm">
      <div className="flex items-center gap-2 bg-easy/10 px-3 py-2 font-medium text-easy">
        <Check className="size-4" />
        Correct. Your rows match.
      </div>
      {rows.map(([name, n]) => (
        <div key={name} className="flex justify-between border-t border-border px-3 py-1.5 font-mono text-xs">
          <span>{name}</span>
          <span className="tabular-nums">{n}</span>
        </div>
      ))}
    </div>
  );
}

function Weakest() {
  const topics = [
    { name: "Hypothesis testing", pct: 22 },
    { name: "Joins", pct: 58 },
    { name: "Pivot tables", pct: 86 },
  ];
  return (
    <div className="space-y-2.5 text-sm">
      {topics.map((t, i) => (
        <div key={t.name} className="flex items-center gap-3">
          <span className={cn("w-36 shrink-0", i > 0 && "text-muted-foreground")}>{t.name}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${t.pct}%` }} />
          </span>
          <span className="w-10 text-right text-xs text-muted-foreground">{i === 0 ? "next" : ""}</span>
        </div>
      ))}
    </div>
  );
}
