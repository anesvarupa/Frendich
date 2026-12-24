import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "butter"
  | "secondary"
  | "ghost"
  | "danger";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-on-dark hover:bg-hover fr-focus-paper disabled:bg-[#E5E8E4] disabled:text-muted",
  butter:
    "bg-butter text-ink hover:bg-[#EFE096] fr-focus-forest disabled:bg-butter/60 disabled:text-ink/60",
  secondary:
    "bg-surface text-ink border border-border hover:bg-soft/60 fr-focus-paper disabled:bg-soft disabled:text-muted",
  ghost:
    "bg-transparent text-accent hover:text-hover fr-focus-paper px-2 disabled:text-muted",
  danger:
    "bg-transparent text-danger hover:bg-danger-soft fr-focus-paper px-3 disabled:text-muted",
};

export function Button({
  variant = "primary",
  loading = false,
  loadingLabel,
  leadingIcon,
  trailingIcon,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill px-6 text-[15px] font-semibold leading-5 transition-[background-color,color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.96] cursor-pointer disabled:cursor-not-allowed",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {!loading && leadingIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {leadingIcon}
        </span>
      ) : null}
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
      {!loading && trailingIcon ? (
        <span aria-hidden="true" className="fr-arrow-right inline-flex shrink-0">
          {trailingIcon}
        </span>
      ) : null}
    </button>
  );
}
