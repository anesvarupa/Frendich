import { describe, expect, it } from "vitest";
import { isValidFriendId } from "@/domain/friend-id";
import {
  DEMO_DIRECTORY,
  DEMO_VIEWER,
  findDemoPersonByFriendCode,
  isDemoUserId,
} from "@/lib/demo-mode";

describe("demo-mode dataset", () => {
  it("uses valid unique Friend IDs across the viewer and sample directory", () => {
    const allCodes = [
      DEMO_VIEWER.friendCode,
      ...DEMO_DIRECTORY.map((person) => person.friendCode),
    ];

    expect(new Set(allCodes).size).toBe(allCodes.length);
    for (const code of allCodes) {
      expect(isValidFriendId(code)).toBe(true);
    }
  });

  it("identifies only the demo guest viewer id as demo", () => {
    expect(isDemoUserId(DEMO_VIEWER.id)).toBe(true);
    expect(isDemoUserId("real_user_123")).toBe(false);
  });

  it("finds sample directory entries by exact Friend ID and returns null for unknown IDs", () => {
    expect(findDemoPersonByFriendCode("FR-4N8T3C")?.name).toBe("Amar");
    expect(findDemoPersonByFriendCode("FR-8P4D6R")?.name).toBe("Lejla");
    expect(findDemoPersonByFriendCode("FR-000000")).toBeNull();
  });

  it("uses first-name-only display names in the demo dataset", () => {
    expect(DEMO_VIEWER.name).not.toContain(" ");
    for (const person of DEMO_DIRECTORY) {
      expect(person.name).not.toContain(" ");
    }
  });
});
