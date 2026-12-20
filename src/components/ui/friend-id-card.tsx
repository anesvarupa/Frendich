import { User } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FriendIdCardProps {
  friendCode: string;
  tone?: "soft" | "forest";
  className?: string;
}

export function FriendIdCard({
  friendCode,
  tone = "soft",
  className,
}: FriendIdCardProps) {
  const isForest = tone === "forest";

  return (
    <div
      className={cn(
        "rounded-surface p-6 space-y-3",
        isForest ? "bg-forest text-on-dark" : "bg-soft text-ink",
        className
      )}
    >
      <p
        className={cn(
          "inline-flex items-center gap-2 text-[14px] font-semibold leading-5",
          isForest ? "text-on-dark-muted" : "text-accent"
        )}
      >
        <User aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.9} />
        <span>Your friend ID</span>
      </p>

      <p className="font-display text-[28px] font-bold leading-none tracking-[0.02em] select-all">
        {friendCode}
      </p>

      <p
        className={cn(
          "text-[14px] leading-[21px]",
          isForest ? "text-on-dark-muted" : "text-muted"
        )}
      >
        Share this exact ID with someone you know.
      </p>
    </div>
  );
}
