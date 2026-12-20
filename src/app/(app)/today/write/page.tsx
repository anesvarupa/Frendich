import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AnswerComposer } from "@/components/today/answer-composer";
import { QuestionReferenceCard } from "@/components/today/question-reference-card";
import { requireCurrentUser } from "@/lib/session";
import { getTodayDashboardData } from "@/lib/today-data";

async function WriteAnswerContent() {
  const currentUser = await requireCurrentUser();
  const data = await getTodayDashboardData(currentUser.id);

  if (data.myAnswer) {
    redirect("/today/shared");
  }

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Write an answer
      </h1>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,410px)_minmax(0,1fr)] lg:gap-12">
        <QuestionReferenceCard question={data.question} />
        <AnswerComposer questionId={data.question.id} />
      </div>
    </div>
  );
}

export default function WriteAnswerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 animate-pulse">
          <div className="h-14 w-64 rounded-field bg-soft" />
          <div className="grid gap-8 lg:grid-cols-[410px_1fr]">
            <div className="h-80 rounded-feature bg-soft" />
            <div className="h-64 rounded-field bg-soft" />
          </div>
        </div>
      }
    >
      <WriteAnswerContent />
    </Suspense>
  );
}
