"use client";
import { codeProblem } from "@/lib/judge/problems";
import { CodePad } from "./code-pad";

/** A bank question that runs here. Loaded on demand, because it brings every test with it. */
export default function BankPad({
  slug,
  ...props
}: { slug: string } & Omit<React.ComponentProps<typeof CodePad>, "problem" | "heading">) {
  const problem = codeProblem(slug);
  return problem ? <CodePad problem={problem} heading={false} {...props} /> : null;
}
