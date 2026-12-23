"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export interface RevealItemProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Calm, editorial entrance for semantic page sections (heading, hero card,
 * primary/secondary columns). Uses opacity-only cross-fade under reduced motion.
 */
export function RevealItem({
  children,
  delay = 0,
  className,
}: RevealItemProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <m.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.26,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EASE_OUT,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
