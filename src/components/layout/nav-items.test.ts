import { describe, expect, it } from "vitest";
import { isNavItemActive } from "@/components/layout/nav-items";

describe("isNavItemActive", () => {
  it("matches exact route paths", () => {
    expect(isNavItemActive("/today", "/today")).toBe(true);
    expect(isNavItemActive("/friends", "/friends")).toBe(true);
  });

  it("matches nested subroutes and today's answers under a section", () => {
    expect(isNavItemActive("/today/write", "/today")).toBe(true);
    expect(isNavItemActive("/answers", "/today")).toBe(true);
    expect(isNavItemActive("/friends/find", "/friends")).toBe(true);
  });

  it("does not match sibling routes or shared prefixes", () => {
    expect(isNavItemActive("/friends", "/today")).toBe(false);
    expect(isNavItemActive("/today-archive", "/today")).toBe(false);
  });
});
