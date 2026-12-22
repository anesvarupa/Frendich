"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";

export interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center px-5 md:h-[92px] md:px-8 xl:px-24">
          <Link
            href="/today"
            className="fr-focus-paper inline-flex min-h-[44px] items-center rounded-field font-display text-[30px] font-extrabold leading-none tracking-[-0.05em] text-ink md:text-[35px]"
          >
            frendich.
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 py-16 md:px-8 xl:px-24">
        <div role="alert" className="max-w-[460px] space-y-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-pill bg-danger-soft text-danger">
            <AlertCircle aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-3">
            <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
              Something went wrong
            </h1>
            <p className="text-[15px] leading-[22px] text-muted">
              We couldn&apos;t finish loading this page. Try again in a moment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="button"
              variant="primary"
              onClick={reset}
              trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
            >
              Try again
            </Button>

            <Link
              href="/today"
              className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-colors hover:bg-soft/60"
            >
              Back to Today
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
