"use client";

import { AlertCircle, CheckCircle2, Inbox } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BannerTone = "info" | "success" | "danger";

export interface BannerProps {
  tone?: BannerTone;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

const toneClasses: Record<BannerTone, string> = {
  info: "bg-soft text-ink",
  success: "bg-soft text-ink",
  danger: "bg-danger-soft text-danger",
};

const toneIcons: Record<BannerTone, typeof Inbox> = {
  info: Inbox,
  success: CheckCircle2,
  danger: AlertCircle,
};

export function Banner({
  tone = "info",
  title,
  description,
  action,
  className,
}: BannerProps) {
  const Icon = toneIcons[tone];
  const prefersReducedMotion = useReducedMotion();

  return (
    <m.div
      role={tone === "danger" ? "alert" : "status"}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
      className={cn(
        "flex items-start justify-between gap-4 rounded-surface px-5 py-4",
        toneClasses[tone],
        className
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className="mt-0.5 h-5 w-5 shrink-0"
          strokeWidth={1.9}
        />
        <div className="space-y-1">
          <p className="text-[15px] font-semibold leading-5">{title}</p>
          {description ? (
            <p className="text-[14px] leading-[21px] opacity-90">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </m.div>
  );
}
