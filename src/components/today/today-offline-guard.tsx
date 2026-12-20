"use client";

import { ArrowRight, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { Button, FriendIdCard } from "@/components/ui";
import { useOnlineStatus } from "./use-online-status";

export interface TodayOfflineGuardProps {
  friendCode: string;
  children: ReactNode;
}

export function TodayOfflineGuard({
  friendCode,
  children,
}: TodayOfflineGuardProps) {
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  if (isOnline) {
    return <>{children}</>;
  }

  function handleRetry() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Today
      </h1>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,410px)] lg:gap-12">
        <div role="alert" className="space-y-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-pill bg-danger-soft text-danger">
            <WifiOff aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              Can&apos;t load today&apos;s question
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              Check your connection, then try again.
            </p>
          </div>

          <div className="pt-2">
            <Button
              type="button"
              variant="primary"
              loading={isRefreshing}
              loadingLabel="Checking..."
              trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
              onClick={handleRetry}
            >
              Try again
            </Button>
          </div>
        </div>

        <FriendIdCard friendCode={friendCode} tone="soft" />
      </div>
    </div>
  );
}
