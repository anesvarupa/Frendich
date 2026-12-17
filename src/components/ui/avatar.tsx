import { cn } from "@/lib/cn";

export type AvatarTone = "sage" | "clay" | "blush" | "soft";
export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  name: string;
  tone?: AvatarTone;
  size?: AvatarSize;
  className?: string;
}

const toneClasses: Record<AvatarTone, string> = {
  sage: "bg-sage text-ink",
  clay: "bg-clay text-ink",
  blush: "bg-blush text-ink",
  soft: "bg-soft text-ink",
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-9 w-9 text-[13px]",
  md: "h-11 w-11 text-[14px]",
  lg: "h-14 w-14 text-[18px]",
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const second = parts[1];

  if (!first) {
    return "?";
  }

  const firstChar = [...first][0] ?? "";
  if (second) {
    const secondChar = [...second][0] ?? "";
    return `${firstChar}${secondChar}`.toLocaleUpperCase("bs-BA");
  }

  const secondFromFirst = [...first][1] ?? "";
  return `${firstChar}${secondFromFirst}`.toLocaleUpperCase("bs-BA");
}

export function Avatar({
  name,
  tone = "sage",
  size = "md",
  className,
}: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-pill font-semibold tracking-tight",
        toneClasses[tone],
        sizeClasses[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
