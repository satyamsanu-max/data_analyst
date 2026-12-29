"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { TRACKS, type Track } from "@/data/types";
import { cn } from "@/lib/utils";
import { TrackIcon } from "./track-icon";
import { Button, LinkButton } from "./ui";

type Sample = {
  topic: string;
  question: string;
  unit: string;
  /** Inclusive range counted as correct. */
  accept: [number, number];
  answer: string;
  why: string;
};

/** One question per track, each with a checkable number for an answer. */
const SAMPLES: Record<Track, Sample> = {
  "Data Analyst": {
    topic: "Metrics",
    question: "Checkout conversion fell from 4.0% to 3.2% in a week. What is the relative drop?",
    unit: "%",
    accept: [19.9, 20.1],
    answer: "20%",
    why: "The fall is 0.8 points, and 0.8 ÷ 4.0 is 20%. Say which one you mean: a 0.8-point drop and a 20% drop sound very different to a manager.",
  },
  "Data Science": {
    topic: "Probability",
    question:
      "1% of payments are fraud. A model catches 90% of fraud and wrongly flags 5% of honest payments. A payment is flagged. What is the chance it is fraud?",
    unit: "%",
    accept: [15, 16],
    answer: "About 15%",
    why: "Per 1,000 payments, 9 frauds are flagged and so are 49.5 honest ones. 9 ÷ 58.5 is about 15%. Honest payments are so common that their mistakes outnumber the catches.",
  },
  "Product Management": {
    topic: "Metrics",
    question: "An app has 20,000 daily active users and 80,000 monthly active users. What is its stickiness?",
    unit: "%",
    accept: [24.9, 25.1],
    answer: "25%",
    why: "Stickiness is daily users ÷ monthly users: 20,000 ÷ 80,000. The average user shows up about one day in four. Next, say whether that is good for this kind of product.",
  },
  "Business Analyst": {
    topic: "Process",
    question:
      "A claim passes through three desks, taking 4, 10 and 5 minutes, with one person at each. How many claims can the team finish per hour?",
    unit: "per hour",
    accept: [6, 6],
    answer: "6 per hour",
    why: "The slowest desk sets the pace. One claim leaves the 10-minute desk every 10 minutes, so 6 an hour. Speeding up the other two changes nothing.",
  },
  Custom: {
    topic: "Your mix",
    question:
      "You are choosing 2 topics to study tonight from a list of 5. How many different pairs are there?",
    unit: "pairs",
    accept: [10, 10],
    answer: "10",
    why: "5 choices, then 4, is 20. Each pair was counted twice, so 10. Your own track works the same way: any topics, from any role.",
  },
};

export function TrackSampler() {
  const [track, setTrack] = useState<Track>("Data Analyst");
  return (
    <section className="mt-10 grid items-center gap-8 border-t py-10 lg:grid-cols-2">
      <div>
        <h2 className="text-2xl font-semibold">Interview tracks</h2>
        <p className="mt-2 text-muted-foreground">
          Try a sample question, then build a daily plan for your role.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {TRACKS.map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={track === t}
              onClick={() => setTrack(t)}
              className={cn(
                "flex items-center gap-2 rounded-lg border py-1.5 pl-1.5 pr-3 text-sm font-medium",
                track === t ? "border-primary bg-primary/5" : "hover:bg-secondary",
              )}
            >
              <TrackIcon track={t} className="size-7 [&>svg]:size-4" />
              {t}
            </button>
          ))}
        </div>
        <LinkButton className="mt-6" href={"/signup?track=" + encodeURIComponent(track)}>
          {track === "Custom" ? "Create a custom plan" : "Start " + track + " prep"}
        </LinkButton>
      </div>
      <TryOne key={track} track={track} />
    </section>
  );
}

/** The product in miniature: answer something, get checked, see why. */
function TryOne({ track }: { track: Track }) {
  const s = SAMPLES[track];
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [shown, setShown] = useState(false);

  function check(e: React.FormEvent) {
    e.preventDefault();
    const n = Number.parseFloat(value.replace(/[%,\s]/g, ""));
    if (Number.isNaN(n)) return;
    const right = n >= s.accept[0] && n <= s.accept[1];
    setResult(right ? "right" : "wrong");
    if (right) setShown(true);
  }

  return (
    <div className="surface animate-fade-in p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">Try one now</span>
        <span className="text-muted-foreground">
          {track === "Custom" ? s.topic : `${track} · ${s.topic}`}
        </span>
      </div>

      <p className="mt-4 text-lg leading-relaxed">{s.question}</p>

      <form onSubmit={check} className="mt-5 flex flex-wrap items-center gap-2">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setResult(null);
          }}
          inputMode="decimal"
          aria-label={`Your answer, ${s.unit}`}
          placeholder="Your answer"
          className="h-10 w-32 rounded-md border border-input bg-background px-3 text-sm tabular-nums outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <span className="text-sm text-muted-foreground">{s.unit}</span>
        <Button type="submit" className="h-10" disabled={!value.trim()}>
          Check
        </Button>
        {!shown && (
          <Button type="button" variant="ghost" className="h-10" onClick={() => setShown(true)}>
            Show answer
          </Button>
        )}
      </form>

      <div aria-live="polite">
        {result && (
          <p
            className={cn(
              "mt-4 flex items-center gap-2 text-sm font-medium",
              result === "right" ? "text-easy" : "text-hard",
            )}
          >
            {result === "right" ? <Check className="size-4" /> : <X className="size-4" />}
            {result === "right" ? "Correct" : shown ? "Not quite" : "Not quite. Have another go."}
          </p>
        )}
        {shown && (
          <div className="mt-3 animate-fade-in rounded-md bg-secondary/60 p-4 text-sm leading-relaxed">
            <span className="font-semibold">{s.answer}.</span>{" "}
            <span className="text-muted-foreground">{s.why}</span>
          </div>
        )}
      </div>
    </div>
  );
}
