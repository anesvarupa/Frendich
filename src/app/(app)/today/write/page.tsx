import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RevealItem } from "@/components/motion/reveal";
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
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Write an answer
        </h1>
      </RevealItem>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,410px)_minmax(0,1fr)] lg:gap-12">
        <RevealItem delay={0.07}>
          <QuestionReferenceCard question={data.question} />
        </RevealItem>
        <RevealItem delay={0.14}>
          <AnswerComposer questionId={data.question.id} />
        </RevealItem>
      </div>
    </div>
  );
}

export default function WriteAnswerPage() {
  return (
    <Suspense fallback={null}>
      <WriteAnswerContent />
    </Suspense>
  );
}
