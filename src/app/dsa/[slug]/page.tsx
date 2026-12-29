import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DsaProblem } from "@/components/code/dsa-problem";
import { PublicFrame } from "@/components/public-frame";
import { getCurrentUser } from "@/lib/auth";
import { CODE_SUMMARIES, solvedCode } from "@/lib/judge/account";
import { BANK_IDS } from "@/lib/judge/bank-ids";
import { codeProblem } from "@/lib/judge/problems";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const problem = codeProblem((await params).slug);
  return { title: `${problem?.title ?? "Not found"} · LYFF` };
}

export default async function DsaProblemPage({ params }: Props) {
  const { slug } = await params;
  const problem = codeProblem(slug);
  if (!problem) notFound();
  const user = await getCurrentUser();
  return (
    <PublicFrame signedIn={!!user}>
      <DsaProblem
        key={slug}
        problem={problem}
        problems={CODE_SUMMARIES}
        account={user ? await solvedCode(user.id) : {}}
        questionId={BANK_IDS[slug]}
        sourceUrl={`https://leetcode.com/problems/${slug}/`}
        signedIn={!!user}
      />
    </PublicFrame>
  );
}
