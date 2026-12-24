import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { RevealItem } from "@/components/motion/reveal";
import { ClearDraftOnMount } from "@/components/today/clear-draft-on-mount";
import { QuestionReferenceCard } from "@/components/today/question-reference-card";
import { Avatar } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import { getCircleAnswersPageData } from "@/lib/answers-data";
import { requireCurrentUser } from "@/lib/session";
import { formatSarajevoTimeLabel } from "@/lib/today-data";

interface AnswersPageProps {
  searchParams: Promise<{ shared?: string }>;
}

async function AnswersContent({ searchParams }: AnswersPageProps) {
  const [currentUser, params] = await Promise.all([
    requireCurrentUser(),
    searchParams,
  ]);
  const data = await getCircleAnswersPageData(currentUser.id);
  const justShared = params.shared === "1";

  const circleCountLabel =
    data.entries.length === 1
      ? "1 friend answered"
      : `${data.entries.length} friends answered`;

  return (
    <div className="space-y-8 md:space-y-10">
      {data.myAnswer ? (
        <ClearDraftOnMount questionId={data.question.id} />
      ) : null}

      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Today&apos;s answers
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07} className="space-y-10">
          <section aria-labelledby="your-answer-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2
                id="your-answer-heading"
                className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
              >
                Your answer
              </h2>

              {justShared && data.myAnswer ? (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2}
                  />
                  <span>Shared with your friends</span>
                </p>
              ) : null}
            </div>

            {data.myAnswer ? (
              <article className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={currentUser.name}
                    tone={currentUser.avatarTone}
                    imageUrl={currentUser.image}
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
            ) : (
              <div className="space-y-3 pt-1">
                <p className="text-[15px] leading-[22px] text-muted">
                  You haven&apos;t shared an answer to today&apos;s question
                  yet.
                </p>
                <Link
                  href="/today/write"
                  className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
                >
                  <span>Write an answer</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="fr-arrow-right h-4 w-4"
                    strokeWidth={2}
                  />
                </Link>
              </div>
            )}
          </section>

          <section
            aria-labelledby="circle-answers-heading"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2
                id="circle-answers-heading"
                className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
              >
                From your circle
              </h2>

              {data.entries.length > 0 ? (
                <p className="text-[13px] font-medium text-muted">
                  {circleCountLabel}
                </p>
              ) : null}
            </div>

            {data.friendCount === 0 ? (
              <div className="space-y-4 pt-1">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
                  <MessageSquare
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.9}
                  />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-[20px] font-bold leading-7 tracking-[-0.02em] text-ink">
                    No friends yet
                  </h3>
                  <p className="text-[15px] leading-[22px] text-muted">
                    Add a friend to start seeing each other&apos;s daily
                    answers.
                  </p>
                </div>

                <div className="pt-1">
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
                </div>
              </div>
            ) : data.entries.length === 0 ? (
              <div className="space-y-3 pt-1">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
                  <MessageSquare
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.9}
                  />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-[20px] font-bold leading-7 tracking-[-0.02em] text-ink">
                    Your friends haven&apos;t answered yet
                  </h3>
                  <p className="text-[15px] leading-[22px] text-muted">
                    Check back later once someone in your circle shares
                    today&apos;s answer.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {data.entries.map((entry) => (
                  <li key={entry.id} className="space-y-3 py-5 first:pt-2">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={entry.authorName}
                        tone={entry.authorTone}
                        imageUrl={entry.authorImage}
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
            )}
          </section>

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
            <QuestionReferenceCard
              question={data.question}
              formattedDate={data.formattedDate}
            />
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function AnswersPage({ searchParams }: AnswersPageProps) {
  return (
    <Suspense fallback={null}>
      <AnswersContent searchParams={searchParams} />
    </Suspense>
  );
}
