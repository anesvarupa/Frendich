"use client";

import { CircleUserRound, Inbox, Sun, Users } from "lucide-react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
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

const NAV_PILL_SPRING = {
  type: "spring",
  duration: 0.4,
  bounce: 0,
} as const;

export interface AppNavigationProps {
  userName: string;
  userFullName?: string;
  userTone?: AvatarTone;
  userImage?: string | null;
}

export function AppNavigation({
  userName,
  userFullName,
  userTone = "sage",
  userImage = null,
}: AppNavigationProps) {
  const pathname = usePathname();
  // Track optimistic click target and clear it immediately as soon as pathname changes
  // so returning to an earlier route via in-page links never resurrects a stale tab.
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const [optimisticHref, setOptimisticHref] = useState<string | null>(null);

  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    setOptimisticHref(null);
  }

  const activePathname = optimisticHref ?? pathname;

  function handleNavClick(href: string) {
    if (!isNavItemActive(pathname, href)) {
      setOptimisticHref(href);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:h-[92px] md:px-8 xl:px-24">
          <Link
            href="/today"
            prefetch={true}
            onClick={() => handleNavClick("/today")}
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
              const active = isNavItemActive(activePathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => handleNavClick(item.href)}
                  aria-current={
                    isNavItemActive(pathname, item.href) ? "page" : undefined
                  }
                  className={cn(
                    "relative inline-flex h-[44px] min-w-[108px] items-center justify-center gap-2 rounded-pill px-4 text-[15px] font-semibold leading-5 transition-[color,background-color] duration-150 ease-out",
                    active
                      ? "text-on-dark fr-focus-forest"
                      : "text-ink hover:bg-soft/70 fr-focus-paper"
                  )}
                >
                  {active ? (
                    <m.span
                      layoutId="desktop-nav-pill"
                      aria-hidden="true"
                      style={{ borderRadius: 999 }}
                      transition={NAV_PILL_SPRING}
                      className="absolute inset-0 bg-forest"
                    />
                  ) : null}
                  <Icon
                    aria-hidden="true"
                    className="relative z-10 h-[18px] w-[18px] shrink-0"
                    strokeWidth={1.85}
                  />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/profile"
            prefetch={true}
            onClick={() => handleNavClick("/profile")}
            aria-label={`Open profile for ${userFullName ?? userName}`}
            className="fr-focus-paper inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-pill pr-1 text-[15px] font-semibold text-ink transition-opacity duration-150 ease-out hover:opacity-85 min-[360px]:gap-2.5"
          >
            <Avatar
              name={userFullName ?? userName}
              tone={userTone}
              imageUrl={userImage}
              size="md"
            />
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
          const active = isNavItemActive(activePathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => handleNavClick(item.href)}
              aria-current={
                isNavItemActive(pathname, item.href) ? "page" : undefined
              }
              className={cn(
                "relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-pill px-1.5 py-1.5 text-[11px] font-semibold leading-tight transition-[color,background-color] duration-150 ease-out min-[360px]:text-[12px]",
                active
                  ? "text-on-dark fr-focus-forest"
                  : "text-ink hover:bg-soft/70 fr-focus-paper"
              )}
            >
              {active ? (
                <m.span
                  layoutId="mobile-nav-pill"
                  aria-hidden="true"
                  style={{ borderRadius: 999 }}
                  transition={NAV_PILL_SPRING}
                  className="absolute inset-0 bg-forest"
                />
              ) : null}
              <Icon
                aria-hidden="true"
                className="relative z-10 h-[18px] w-[18px] shrink-0"
                strokeWidth={1.85}
              />
              <span className="relative z-10 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
