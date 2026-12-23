import {
  ArrowLeft,
  ArrowRight,
  MessageSquare,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { RevealItem } from "@/components/motion/reveal";
import { Avatar, Surface } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import { getCircleAnswersPageData } from "@/lib/answers-data";
import { requireCurrentUser } from "@/lib/session";
import { formatSarajevoTimeLabel } from "@/lib/today-data";

async function AnswersContent() {
  const currentUser = await requireCurrentUser();
  const data = await getCircleAnswersPageData(currentUser.id);

  const countLabel =
    data.entries.length === 1
      ? "1 friend answered"
      : `${data.entries.length} friends answered`;

  const ownAnswerHref = data.hasOwnAnswer ? "/today/shared" : "/today/write";
  const ownAnswerLabel = data.hasOwnAnswer
    ? "View my answer"
    : "Write my answer";

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Friends&apos; answers
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07} className="space-y-8">
          {data.friendCount === 0 ? (
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
                <MessageSquare
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.9}
                />
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
                  No answers yet
                </h2>
                <p className="text-[15px] leading-[22px] text-muted">
                  Add a friend to start seeing each other&apos;s daily answers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/friends/find"
                  className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
                >
                  <span>Find a friend</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="fr-arrow-right h-4 w-4"
                    strokeWidth={2}
                  />
                </Link>

                <Link
                  href={ownAnswerHref}
                  className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
                >
                  {ownAnswerLabel}
                </Link>
              </div>
            </div>
          ) : data.entries.length === 0 ? (
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
                <MessageSquare
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.9}
                />
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
                  Your friends haven&apos;t answered yet
                </h2>
                <p className="text-[15px] leading-[22px] text-muted">
                  Check back later. You can still share your own answer.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href={ownAnswerHref}
                  className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
                >
                  <span>{ownAnswerLabel}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="fr-arrow-right h-4 w-4"
                    strokeWidth={2}
                  />
                </Link>
              </div>
            </div>
          ) : (
            <section aria-labelledby="answers-count-heading" className="space-y-4">
              <div className="border-b border-line pb-3">
                <h2
                  id="answers-count-heading"
                  className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                >
                  {countLabel}
                </h2>
              </div>

              <ul className="divide-y divide-line">
                {data.entries.map((entry) => (
                  <li key={entry.id} className="space-y-3 py-5 first:pt-2">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={entry.authorName}
                        tone={entry.authorTone}
                        size="md"
                      />
                      <div>
                        <p className="text-[15px] font-semibold leading-5 text-ink">
                          {getFirstName(entry.authorName)}
                        </p>
                        <p className="text-[13px] font-medium text-muted">
                          Today · {formatSarajevoTimeLabel(entry.createdAt)}
                        </p>
                      </div>
                    </div>

                    <p className="text-[17px] leading-[27px] text-ink whitespace-pre-wrap break-words">
                      {entry.body}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div>
            <Link
              href="/today"
              className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
            >
              <ArrowLeft
                aria-hidden="true"
                className="fr-arrow-left h-4 w-4"
                strokeWidth={2}
              />
              <span>Back to Today</span>
            </Link>
          </div>
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside>
            <Surface tone="soft" radius="feature" className="space-y-4 p-6">
              <p className="inline-flex items-center gap-2 text-[13px] font-semibold leading-5 text-accent">
                <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
                <span>Daily question</span>
              </p>

              <h2 className="font-serif text-[32px] leading-[1.12] tracking-[-0.015em] text-ink">
                {data.question.prompt}
              </h2>

              <p className="text-[13px] font-medium text-muted">
                {data.formattedDate}
              </p>
            </Surface>
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function AnswersPage() {
  return (
    <Suspense
      fallback={
        <div className="fr-delayed-skeleton space-y-8">
          <div className="h-14 w-64 rounded-field bg-soft/75" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-48 rounded-surface bg-soft/60" />
            <div className="h-44 rounded-feature bg-soft/60" />
          </div>
        </div>
      }
    >
      <AnswersContent />
    </Suspense>
  );
}
