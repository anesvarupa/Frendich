import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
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
        <div className="max-w-[460px] space-y-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-accent">
            404 · Not found
          </p>

          <div className="space-y-3">
            <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
              Page not found
            </h1>
            <p className="text-[15px] leading-[22px] text-muted">
              The page you&apos;re looking for doesn&apos;t exist or may have
              moved.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/today"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Go to Today</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
