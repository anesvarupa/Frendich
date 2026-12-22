"use client";

import { CircleUserRound, Inbox, Sun, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, type AvatarTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  APP_NAV_ITEMS,
  isNavItemActive,
  type NavIconKey,
} from "./nav-items";

const iconMap: Record<NavIconKey, typeof Sun> = {
  sun: Sun,
  users: Users,
  inbox: Inbox,
  profile: CircleUserRound,
};

export interface AppNavigationProps {
  userName: string;
  userFullName?: string;
  userTone?: AvatarTone;
}

export function AppNavigation({
  userName,
  userFullName,
  userTone = "sage",
}: AppNavigationProps) {
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:h-[92px] md:px-8 xl:px-24">
          <Link
            href="/today"
            className="fr-focus-paper inline-flex min-h-[44px] items-center rounded-field font-display text-[30px] font-extrabold leading-none tracking-[-0.05em] text-ink md:text-[35px]"
          >
            frendich.
          </Link>

          <nav
            aria-label="Primary"
            className="fr-glass-nav hidden items-center gap-1 rounded-pill border border-line/70 p-[5px] md:flex"
          >
            {APP_NAV_ITEMS.map((item) => {
              const Icon = iconMap[item.icon];
              const active = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-[44px] min-w-[108px] items-center justify-center gap-2 rounded-pill px-4 text-[15px] font-semibold leading-5 transition-colors",
                    active
                      ? "bg-forest text-on-dark fr-focus-forest"
                      : "text-ink hover:bg-soft/70 fr-focus-paper"
                  )}
                >
                  <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/profile"
            aria-label={`Open profile for ${userFullName ?? userName}`}
            className="fr-focus-paper inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-pill pr-1 text-[15px] font-semibold text-ink hover:opacity-85 transition-opacity min-[360px]:gap-2.5"
          >
            <Avatar name={userFullName ?? userName} tone={userTone} size="md" />
            <span className="max-w-[84px] truncate min-[360px]:max-w-[120px]">
              {userName}
            </span>
          </Link>
        </div>
      </header>

      <nav
        aria-label="Mobile primary"
        className="fr-glass-nav fixed inset-x-3 bottom-4 z-40 mx-auto grid max-w-[390px] grid-cols-4 gap-1 rounded-pill border border-line/80 p-1.5 md:hidden"
      >
        {APP_NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const active = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-pill px-1.5 py-1.5 text-[11px] font-semibold leading-tight transition-colors min-[360px]:text-[12px]",
                active
                  ? "bg-forest text-on-dark fr-focus-forest"
                  : "text-ink hover:bg-soft/70 fr-focus-paper"
              )}
            >
              <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
