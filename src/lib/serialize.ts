import type { FullPlan } from "./plan-service";
import type { TaskCardData } from "@/components/session-view";
import { PRACTICE_DDL } from "./practice-schema";

/** The quantity a numeric question wants, pulled out of its stored answer spec. */
function parseAsk(answerSpec: string | null): string | undefined {
  if (!answerSpec) return undefined;
  try {
    return (JSON.parse(answerSpec) as { ask?: string }).ask;
  } catch {
    return undefined;
  }
}

export function slotLabelFor(category: string): string {
  if (category === "Probability" || category === "Statistics") return "Probability/Statistics";
  if (category === "ML" || category === "Python") return "ML/Python";
  return category;
}

export function toTaskCards(plan: FullPlan, fromLastTime: Set<string> = new Set()): TaskCardData[] {
  return plan.tasks.map((t) => ({
    id: t.id,
    planId: t.planId,
    position: t.position,
    plannedMinutes: t.plannedMinutes,
    status: t.status,
    outcome: t.outcome,
    elapsedSeconds: t.elapsedSeconds,
    startedAt: t.startedAt ? t.startedAt.toISOString() : null,
    swapped: t.swapped,
    fromLastTime: fromLastTime.has(t.questionId),
    slotLabel: slotLabelFor(t.question.category),
    question: {
      id: t.question.id,
      ownerId: plan.userId,
      title: t.question.title,
      category: t.question.category,
      topicName: t.question.topic.name,
      pattern: t.question.pattern,
      difficulty: t.question.difficulty,
      estimatedMinutes: t.question.estimatedMinutes,
      frequencyScore: t.question.frequencyScore,
      patternValue: t.question.patternValue,
      sourceName: t.question.source?.name ?? null,
      sourceUrl: t.question.sourceUrl,
      sourceNote: t.question.sourceNote,
      companies: t.question.companies.map((c) => c.company.name),
      prompt: t.question.prompt,
      hint: t.question.hint,
      solution: t.question.solution,
      explanation: t.question.explanation,
      framework: t.question.framework,
      assumptions: t.question.assumptions,
      expectedShape: t.question.expectedShape,
      masteryScore: t.question.progress[0]?.masteryScore ?? 0,
      status: t.question.progress[0]?.status ?? "not_started",
      attemptCount: t.question.progress[0]?.attemptCount ?? 0,
      verification: t.question.verification,
      practiceSchema: t.question.category === "SQL" ? PRACTICE_DDL.trim() : undefined,
      ask: parseAsk(t.question.answerSpec),
    },
  }));
}
