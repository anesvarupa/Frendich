"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export interface CopyFriendIdButtonProps {
  friendCode: string;
}

export function CopyFriendIdButton({ friendCode }: CopyFriendIdButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        setStatus("manual");
        return;
      }
      await navigator.clipboard.writeText(friendCode);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCopy}
        className="fr-focus-paper inline-flex min-h-[44px] items-center gap-2 rounded-field text-[15px] font-semibold text-accent transition-colors hover:text-hover cursor-pointer"
      >
        <span>{status === "copied" ? "Friend ID copied" : "Copy my ID"}</span>
        {status === "copied" ? (
          <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        ) : (
          <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
        )}
      </button>

      {status === "manual" ? (
        <p role="status" className="text-[13px] leading-[19px] text-muted">
          Clipboard isn&apos;t available here. Select{" "}
          <span className="font-semibold text-ink select-all">{friendCode}</span>{" "}
          above to copy it manually.
        </p>
      ) : null}
    </div>
  );
}
