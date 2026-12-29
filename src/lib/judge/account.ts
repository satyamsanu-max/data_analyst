import { prisma } from "@/lib/db";
import { SOLVED_STATUSES } from "@/lib/plan-service";
import { BANK_IDS, slugForQuestion } from "./bank-ids";
import { CODE_PROBLEMS } from "./problems";

/** The list as the pages need it, without the tests and solutions. */
export const CODE_SUMMARIES = CODE_PROBLEMS.map(({ slug, title, level, topic }) => ({
  slug,
  title,
  level,
  topic,
}));

/** Coding questions this account has solved: slug to the time of the last answer. */
export async function solvedCode(userId: string): Promise<Record<string, number>> {
  const rows = await prisma.userProgress.findMany({
    where: { userId, questionId: { in: Object.values(BANK_IDS) }, status: { in: SOLVED_STATUSES } },
    select: { questionId: true, lastAttemptDate: true },
  });
  return Object.fromEntries(
    rows.map((r) => [slugForQuestion(r.questionId)!, r.lastAttemptDate?.getTime() ?? 0]),
  );
}
