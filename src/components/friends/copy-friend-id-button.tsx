"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { copyTextToClipboard } from "@/lib/clipboard";

const ICON_SWAP_SPRING = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
} as const;

export interface CopyFriendIdButtonProps {
  friendCode: string;
}

export function CopyFriendIdButton({ friendCode }: CopyFriendIdButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const result = await copyTextToClipboard(friendCode);
    setStatus(result);

    if (result === "copied") {
      timerRef.current = window.setTimeout(() => {
        setStatus("idle");
        timerRef.current = null;
      }, 2800);
    }
  }

  const iconHidden = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.25, filter: "blur(4px)" };

  const iconVisible = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, scale: 1, filter: "blur(0px)" };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleCopy}
        className="fr-focus-paper inline-flex min-h-[44px] items-center gap-2 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96] cursor-pointer"
      >
        <span>{status === "copied" ? "ID copied" : "Copy my ID"}</span>
        <span className="relative inline-flex h-4 w-4 items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {status === "copied" ? (
              <m.span
                key="check"
                initial={iconHidden}
                animate={iconVisible}
                exit={iconHidden}
                transition={ICON_SWAP_SPRING}
                className="inline-flex"
              >
                <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} />
              </m.span>
            ) : (
              <m.span
                key="copy"
                initial={iconHidden}
                animate={iconVisible}
                exit={iconHidden}
                transition={ICON_SWAP_SPRING}
                className="inline-flex"
              >
                <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
              </m.span>
            )}
          </AnimatePresence>
        </span>
      </button>

      {/* Reserved height keeps surrounding layout completely steady when confirmation appears. */}
      <div className="min-h-[22px]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {status === "copied" ? (
            <m.p
              key="copied-note"
              role="status"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
              className="text-[13px] leading-[19px] text-accent"
            >
              Paste it into a message to your friend.
            </m.p>
          ) : status === "manual" ? (
            <m.p
              key="manual-note"
              role="status"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
              className="text-[13px] leading-[19px] text-muted"
            >
              Select{" "}
              <span className="font-semibold text-ink select-all">
                {friendCode}
              </span>{" "}
              above, then use your device&apos;s Copy command.
            </m.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
