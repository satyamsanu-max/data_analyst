"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { recordPracticeAttemptAction } from "@/app/actions";
import { Workbench, type WorkbenchQuestion } from "./workbench";

/**
 * The question page's workspace: the same one as Today's session, recording
 * straight to your progress. Untimed, because there is no session clock here.
 */
export function QuestionPractice({ question, bank }: { question: WorkbenchQuestion; bank: string }) {
  const router = useRouter();

  return (
    <Workbench
      question={question}
      record={async (outcome, evidence) => {
        const r = await recordPracticeAttemptAction(question.id, outcome, evidence);
        if (r.ok) router.refresh();
        return r;
      }}
      after={
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/today" className="text-muted-foreground hover:text-foreground">
            Today’s session
          </Link>
          <Link href={bank} className="cta">
            More {question.category} questions
          </Link>
        </div>
      }
    />
  );
}
