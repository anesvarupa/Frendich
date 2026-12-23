import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClearDraftOnMount } from "@/components/today/clear-draft-on-mount";
import { QuestionReferenceCard } from "@/components/today/question-reference-card";
import { Avatar } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";
import {
  formatSarajevoTimeLabel,
  getTodayDashboardData,
} from "@/lib/today-data";

async function AnswerSharedContent() {
  const currentUser = await requireCurrentUser();
  const data = await getTodayDashboardData(currentUser.id);

  if (!data.myAnswer) {
    redirect("/today/write");
  }

  return (
    <div className="space-y-8">
      <ClearDraftOnMount questionId={data.question.id} />

      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Answer shared
      </h1>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,410px)] lg:gap-12">
        <div className="space-y-6">
          <div className="border-b border-line pb-4">
            <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-accent">
              <CheckCircle2
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={2}
              />
              <span>Shared with your friends</span>
            </p>
          </div>

          <article className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={currentUser.name}
                tone={currentUser.avatarTone}
                size="md"
              />
              <div>
                <p className="text-[15px] font-semibold leading-5 text-ink">
                  You
                </p>
                <p className="text-[13px] font-medium text-muted">
                  Today · {formatSarajevoTimeLabel(data.myAnswer.createdAt)}
                </p>
              </div>
            </div>

            <p className="text-[17px] leading-[27px] text-ink whitespace-pre-wrap break-words">
              {data.myAnswer.body}
            </p>
          </article>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/answers"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Read friends&apos; answers</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>

            <Link
              href="/today"
              className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
            >
              Back to Today
            </Link>
          </div>
        </div>

        <QuestionReferenceCard question={data.question} />
      </div>
    </div>
  );
}

export default function AnswerSharedPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 animate-pulse">
          <div className="h-14 w-64 rounded-field bg-soft" />
          <div className="grid gap-8 lg:grid-cols-[1fr_410px]">
            <div className="h-56 rounded-surface bg-soft" />
            <div className="h-80 rounded-feature bg-soft" />
          </div>
        </div>
      }
    >
      <AnswerSharedContent />
    </Suspense>
  );
}
