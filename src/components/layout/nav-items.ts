export type NavIconKey = "sun" | "users" | "inbox" | "profile";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconKey;
}

export const APP_NAV_ITEMS: readonly NavItem[] = [
  { href: "/today", label: "Today", icon: "sun" },
  { href: "/friends", label: "Friends", icon: "users" },
  { href: "/activity", label: "Activity", icon: "inbox" },
  { href: "/profile", label: "Profile", icon: "profile" },
] as const;

export function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) {
    return true;
  }
  if (href === "/today" && (pathname === "/answers" || pathname.startsWith("/answers/"))) {
    return true;
  }
  return pathname.startsWith(`${href}/`);
}
