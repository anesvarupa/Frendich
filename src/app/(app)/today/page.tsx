import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { RevealItem } from "@/components/motion/reveal";
import { DailyQuestionCard } from "@/components/today/daily-question-card";
import { TodayOfflineGuard } from "@/components/today/today-offline-guard";
import { Avatar } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import { requireCurrentUser } from "@/lib/session";
import {
  formatSarajevoTimeLabel,
  getTodayDashboardData,
} from "@/lib/today-data";

async function TodayContent() {
  const currentUser = await requireCurrentUser();
  const data = await getTodayDashboardData(currentUser.id);

  const hasFriends = data.friendCount > 0;

  return (
    <TodayOfflineGuard friendCode={currentUser.friendCode}>
      <div className="space-y-8 md:space-y-10">
        <RevealItem delay={0}>
          <header className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
              Today
            </h1>
            <p className="inline-flex items-center gap-2 text-[14px] font-medium text-muted">
              <CalendarDays
                aria-hidden="true"
                className="h-[17px] w-[17px]"
                strokeWidth={1.8}
              />
              <span>{data.formattedDate}</span>
            </p>
          </header>
        </RevealItem>

        <RevealItem delay={0.07}>
          <DailyQuestionCard
            question={data.question}
            hasAnswered={Boolean(data.myAnswer)}
          />
        </RevealItem>

        <RevealItem delay={0.14}>
          <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
            <section aria-labelledby="circle-heading" className="space-y-4">
              <div className="flex min-h-[44px] items-center justify-between border-b border-line pb-3">
                <h2
                  id="circle-heading"
                  className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                >
                  From your circle
                </h2>
                {hasFriends ? (
                  <Link
                    href="/answers"
                    className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
                  >
                    <span>View answers</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="fr-arrow-up-right h-4 w-4"
                      strokeWidth={2}
                    />
                  </Link>
                ) : null}
              </div>

              {!hasFriends ? (
                <div className="space-y-3 pt-1">
                  <p className="font-serif text-[26px] leading-[31px] tracking-[-0.01em] text-ink">
                    No friends yet.
                  </p>
                  <p className="text-[14px] leading-[21px] text-muted">
                    Ask someone for their friend ID to see each other&apos;s answers
                    here.
                  </p>
                  <Link
                    href="/friends/find"
                    className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
                  >
                    <span>Find your first friend</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="fr-arrow-right h-4 w-4"
                      strokeWidth={2}
                    />
                  </Link>
                </div>
              ) : data.latestCircleAnswer ? (
                <article className="space-y-3 pt-1">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={data.latestCircleAnswer.authorName}
                      tone={data.latestCircleAnswer.authorTone}
                      size="md"
                    />
                    <div>
                      <p className="text-[15px] font-semibold leading-5 text-ink">
                        {getFirstName(data.latestCircleAnswer.authorName)}
                      </p>
                      <p className="text-[13px] font-medium text-muted">
                        Today ·{" "}
                        {formatSarajevoTimeLabel(data.latestCircleAnswer.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="font-serif text-[26px] leading-[31px] tracking-[-0.01em] text-ink whitespace-pre-wrap break-words">
                    {data.latestCircleAnswer.body}
                  </p>
                </article>
              ) : (
                <div className="space-y-2 pt-1">
                  <p className="font-serif text-[26px] leading-[31px] tracking-[-0.01em] text-ink">
                    Waiting for your circle.
                  </p>
                  <p className="text-[14px] leading-[21px] text-muted">
                    No one in your circle has shared an answer to today&apos;s
                    question yet.
                  </p>
                </div>
              )}
            </section>

            <section aria-labelledby="sidebar-heading" className="space-y-4">
              {data.pendingRequest ? (
                <>
                  <div className="flex min-h-[44px] items-center border-b border-line pb-3">
                    <h2
                      id="sidebar-heading"
                      className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                    >
                      Friend requests
                    </h2>
                  </div>

                  <div className="space-y-4 pt-1">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={data.pendingRequest.requesterName}
                        tone={data.pendingRequest.requesterTone}
                        size="md"
                      />
                      <div>
                        <p className="text-[15px] font-semibold leading-5 text-ink">
                          {getFirstName(data.pendingRequest.requesterName)}
                        </p>
                        <p className="text-[14px] text-muted">
                          Sent you a friend request
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/activity"
                      className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
                    >
                      <span>Review request</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="fr-arrow-right h-4 w-4"
                        strokeWidth={2}
                      />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex min-h-[44px] items-center border-b border-line pb-3">
                    <h2
                      id="sidebar-heading"
                      className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                    >
                      Your friend ID
                    </h2>
                  </div>

                  <div className="space-y-3 pt-1">
                    <p className="font-display text-[26px] font-bold leading-none tracking-[0.02em] text-ink select-all">
                      {currentUser.friendCode}
                    </p>

                    <Link
                      href="/profile"
                      className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
                    >
                      <span>Open profile</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="fr-arrow-right h-4 w-4"
                        strokeWidth={2}
                      />
                    </Link>
                  </div>
                </>
              )}
            </section>
          </div>
        </RevealItem>
      </div>
    </TodayOfflineGuard>
  );
}

function TodayFallback() {
  return (
    <div className="fr-delayed-skeleton space-y-8">
      <div className="h-14 w-40 rounded-field bg-soft/75" />
      <div className="h-[387px] w-full rounded-feature bg-soft/60" />
      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <div className="h-36 rounded-surface bg-soft/50" />
        <div className="h-36 rounded-surface bg-soft/50" />
      </div>
    </div>
  );
}

export default function TodayPage() {
  return (
    <Suspense fallback={<TodayFallback />}>
      <TodayContent />
    </Suspense>
  );
}
