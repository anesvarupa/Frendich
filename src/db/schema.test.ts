import { describe, expect, it } from "vitest";
import { canonicalFriendPairKey } from "@/db/schema";

describe("canonicalFriendPairKey", () => {
  it("returns the same key regardless of user ID argument order", () => {
    expect(canonicalFriendPairKey("user_anes", "user_lejla")).toBe(
      "user_anes:user_lejla"
    );
    expect(canonicalFriendPairKey("user_lejla", "user_anes")).toBe(
      "user_anes:user_lejla"
    );
  });

  it("rejects self-friendship pairs", () => {
    expect(() => canonicalFriendPairKey("user_anes", "user_anes")).toThrow(
      /themselves/
    );
  });
});
