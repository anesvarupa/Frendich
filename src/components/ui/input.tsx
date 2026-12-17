import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  id,
  label,
  error,
  hint,
  className,
  disabled,
  ...props
}: InputProps) {
  const errorId = error && id ? `${id}-error` : undefined;
  const hintId = hint && !error && id ? `${id}-hint` : undefined;
  const describedBy = errorId ?? hintId;

  return (
    <div className="w-full space-y-2">
      {label ? (
        <label
          htmlFor={id}
          className="block text-[15px] font-semibold leading-5 text-ink"
        >
          {label}
        </label>
      ) : null}

      <input
        id={id}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-[52px] w-full rounded-field border bg-surface px-4 text-[15px] text-ink placeholder:text-muted transition-colors focus:outline-none",
          error
            ? "border-danger focus:border-2 focus:border-danger"
            : "border-border focus:border-2 focus:border-focus",
          disabled && "cursor-not-allowed bg-soft text-ink/80",
          className
        )}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="text-[14px] leading-[21px] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-[14px] leading-[21px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
