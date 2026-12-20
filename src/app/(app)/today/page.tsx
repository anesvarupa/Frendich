import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  LockKeyhole,
  Sun,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Avatar, Button, Surface } from "@/components/ui";

export default function TodayPage() {
  return (
    <div className="space-y-8 md:space-y-10">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Today
        </h1>
        <p className="inline-flex items-center gap-2 text-[14px] font-medium text-muted">
          <CalendarDays aria-hidden="true" className="h-[17px] w-[17px]" strokeWidth={1.8} />
          <span>Thursday, 10 December</span>
        </p>
      </header>

      <Surface
        tone="forest"
        radius="feature"
        className="grid overflow-hidden lg:grid-cols-[1.15fr_1fr]"
      >
        <div className="flex flex-col justify-between p-6 md:p-11">
          <div>
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-on-dark-muted">
              <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
              <span>Daily question</span>
            </p>

            <h2 className="mt-5 max-w-[14ch] font-serif text-[42px] leading-[44px] tracking-[-0.02em] text-on-dark md:text-[64px] md:leading-[68px] xl:text-[72px] xl:leading-[74px]">
              What does your ideal Sunday look like?
            </h2>
          </div>

          <div className="mt-8 space-y-5">
            <Button
              variant="butter"
              trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
            >
              Write an answer
            </Button>

            <p className="inline-flex items-center gap-2 text-[14px] leading-[21px] text-on-dark-muted">
              <LockKeyhole aria-hidden="true" className="h-[15px] w-[15px] shrink-0" strokeWidth={1.8} />
              <span>Only your friends can read your answer.</span>
            </p>
          </div>
        </div>

        <div className="relative min-h-[210px] lg:min-h-[387px]">
          <Image
            src="/art/monet-bennecourt.png"
            alt="Claude Monet, On the Bank of the Seine, Bennecourt (1868)"
            fill
            priority
            sizes="(min-width: 1024px) 574px, 100vw"
            className="object-cover object-[center_35%]"
          />
        </div>
      </Surface>

      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <section aria-labelledby="circle-heading" className="space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2
              id="circle-heading"
              className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
            >
              From your circle
            </h2>
            <Link
              href="/friends"
              className="fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent hover:text-hover"
            >
              <span>View answers</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>

          <article className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <Avatar name="Amar" tone="clay" size="md" />
              <div>
                <p className="text-[15px] font-semibold leading-5 text-ink">Amar</p>
                <p className="text-[13px] font-medium text-muted">Today · 10:12</p>
              </div>
            </div>
            <p className="font-serif text-[26px] leading-[31px] tracking-[-0.01em] text-ink">
              Football with friends, then a lunch that lasts all afternoon.
            </p>
          </article>
        </section>

        <section aria-labelledby="requests-heading" className="space-y-4">
          <div className="flex min-h-[44px] items-center border-b border-line pb-3">
            <h2
              id="requests-heading"
              className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
            >
              Friend requests
            </h2>
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-3">
              <Avatar name="Lejla Hadžić" tone="blush" size="md" />
              <div>
                <p className="text-[15px] font-semibold leading-5 text-ink">Lejla</p>
                <p className="text-[14px] text-muted">Sent you a friend request</p>
              </div>
            </div>

            <Link
              href="/activity"
              className="fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent hover:text-hover"
            >
              <span>Review request</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
