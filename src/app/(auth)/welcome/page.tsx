import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { FriendIdCard } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import { requireCurrentUser } from "@/lib/session";

async function WelcomeContent() {
  const currentUser = await requireCurrentUser();
  const firstName = getFirstName(currentUser.name);

  return (
    <div className="space-y-7">
      <div className="space-y-3">
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Welcome, {firstName}.
        </h1>
        <p className="text-[15px] leading-[22px] text-muted">
          Your account is ready. Share your ID with someone you know.
        </p>
      </div>

      <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/today"
          className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-colors hover:bg-hover"
        >
          <span>Go to Today</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        </Link>

        <Link
          href="/friends"
          className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-colors hover:bg-soft/60"
        >
          Find a friend
        </Link>
      </div>
    </div>
  );
}

function WelcomeFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-14 w-64 rounded-field bg-soft" />
      <div className="h-36 w-full rounded-surface bg-soft" />
    </div>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={<WelcomeFallback />}>
      <WelcomeContent />
    </Suspense>
  );
}
