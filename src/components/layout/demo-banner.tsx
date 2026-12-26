import { Eye } from "lucide-react";
import {
  exitDemoModeAction,
  exitDemoToRegisterAction,
} from "@/app/(auth)/actions";

export function DemoBanner() {
  return (
    <div
      role="status"
      className="border-b border-line bg-soft/90 text-ink"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2.5 text-[13px] leading-5 md:px-8 xl:px-24">
        <p className="inline-flex items-center gap-2 font-medium text-ink">
          <Eye
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-accent"
            strokeWidth={1.9}
          />
          <span>
            <strong className="font-semibold">Demo mode</strong> — exploring
            sample circle data (read-only).
          </span>
        </p>

        <div className="flex items-center gap-3">
          <form action={exitDemoToRegisterAction}>
            <button
              type="submit"
              className="fr-focus-paper inline-flex min-h-[32px] items-center rounded-pill bg-accent px-3.5 text-[13px] font-semibold text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96] cursor-pointer"
            >
              Create account
            </button>
          </form>

          <form action={exitDemoModeAction}>
            <button
              type="submit"
              className="fr-focus-paper inline-flex min-h-[32px] items-center rounded-field px-1.5 text-[13px] font-semibold text-accent transition-colors duration-150 hover:text-hover cursor-pointer"
            >
              Exit demo
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
