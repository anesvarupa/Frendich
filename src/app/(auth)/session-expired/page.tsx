import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function SessionExpiredPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Sign in again
        </h1>
        <p className="max-w-[40ch] text-[15px] leading-[22px] text-muted">
          Your session has ended. Sign in to get back to your friends and
          answers.
        </p>
      </div>

      <div>
        <Link
          href="/sign-in"
          className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
        >
          <span>Go to sign in</span>
          <ArrowRight
            aria-hidden="true"
            className="fr-arrow-right h-4 w-4"
            strokeWidth={2}
          />
        </Link>
      </div>
    </div>
  );
}
