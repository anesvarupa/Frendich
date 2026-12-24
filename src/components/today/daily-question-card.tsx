import {
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Sun,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Surface } from "@/components/ui";
import type { ActiveDailyQuestion } from "@/lib/today-data";

export interface DailyQuestionCardProps {
  question: ActiveDailyQuestion;
  hasAnswered: boolean;
}

export function DailyQuestionCard({
  question,
  hasAnswered,
}: DailyQuestionCardProps) {
  return (
    <Surface
      tone="forest"
      radius="feature"
      className="group/hero grid overflow-hidden lg:grid-cols-[1.15fr_1fr]"
    >
      {/* Mobile-first gallery frame on top so the Monet figure is framed cleanly; moves to right on desktop. */}
      <div className="group relative aspect-[16/9] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[387px]">
        <Image
          src={question.artworkUrl}
          alt={`${question.artworkTitle} — ${question.artworkCredit}`}
          title={`${question.artworkTitle} — ${question.artworkCredit}`}
          fill
          priority
          sizes="(min-width: 1024px) 574px, 100vw"
          className="fr-art-zoom object-cover object-[center_42%] lg:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-forest/80 to-transparent lg:hidden"
        />
      </div>

      <div className="flex flex-col justify-between p-6 md:p-9 lg:order-1 lg:p-11">
        <div>
          <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-on-dark-muted">
            <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
            <span>Daily question</span>
          </p>

          <h2 className="mt-4 max-w-[14ch] break-words font-serif text-[36px] leading-[1.06] tracking-[-0.02em] text-on-dark min-[360px]:text-[42px] md:mt-5 md:text-[60px] md:leading-[64px] xl:text-[72px] xl:leading-[74px]">
            {question.prompt}
          </h2>
        </div>

        <div className="mt-7 flex flex-col items-start gap-4 md:mt-8 md:gap-5">
          {hasAnswered ? (
            <Link
              href="/answers"
              className="group fr-focus-forest inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-butter px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-[#EFE096] active:scale-[0.96]"
            >
              <span>View today&apos;s answers</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>
          ) : (
            <Link
              href="/today/write"
              className="group fr-focus-forest inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-butter px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-[#EFE096] active:scale-[0.96]"
            >
              <span>Write an answer</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>
          )}

          <p className="inline-flex items-center gap-2 text-[14px] leading-[21px] text-on-dark-muted">
            {hasAnswered ? (
              <>
                <CheckCircle2
                  aria-hidden="true"
                  className="h-[15px] w-[15px] shrink-0"
                  strokeWidth={1.9}
                />
                <span>You&apos;ve answered today&apos;s question.</span>
              </>
            ) : (
              <>
                <LockKeyhole
                  aria-hidden="true"
                  className="h-[15px] w-[15px] shrink-0"
                  strokeWidth={1.8}
                />
                <span>Only your friends can read your answer.</span>
              </>
            )}
          </p>
        </div>
      </div>
    </Surface>
  );
}
