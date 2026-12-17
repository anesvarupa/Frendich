import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export type SurfaceTone = "paper" | "surface" | "forest" | "soft";
export type SurfaceRadius = "surface" | "feature";

export interface SurfaceProps extends ComponentPropsWithoutRef<"div"> {
  tone?: SurfaceTone;
  radius?: SurfaceRadius;
}

const toneClasses: Record<SurfaceTone, string> = {
  paper: "bg-paper text-ink",
  surface: "bg-surface text-ink border border-line",
  forest: "bg-forest text-on-dark",
  soft: "bg-soft text-ink",
};

const radiusClasses: Record<SurfaceRadius, string> = {
  surface: "rounded-surface",
  feature: "rounded-feature",
};

export function Surface({
  tone = "surface",
  radius = "surface",
  className,
  ...props
}: SurfaceProps) {
  return (
    <div
      className={cn(toneClasses[tone], radiusClasses[radius], className)}
      {...props}
    />
  );
}
