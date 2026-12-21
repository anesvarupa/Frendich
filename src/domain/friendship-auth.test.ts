import { describe, expect, it } from "vitest";
import {
  canRespondToFriendRequest,
  friendRequestDecisionSchema,
} from "@/domain/friendship-auth";

describe("canRespondToFriendRequest", () => {
  const pendingEdge = {
    requesterId: "user_lejla",
    addresseeId: "user_anes",
    status: "pending" as const,
  };

  it("allows the addressee of a pending request to respond", () => {
    expect(canRespondToFriendRequest("user_anes", pendingEdge)).toEqual({
      allowed: true,
    });
  });

  it("forbids the requester from accepting their own outgoing request", () => {
    expect(canRespondToFriendRequest("user_lejla", pendingEdge)).toEqual({
      allowed: false,
      reason: "forbidden",
    });
  });

  it("forbids an unrelated third party from touching another user's request", () => {
    expect(canRespondToFriendRequest("user_harun", pendingEdge)).toEqual({
      allowed: false,
      reason: "forbidden",
    });
  });

  it("rejects non-pending or missing requests", () => {
    expect(canRespondToFriendRequest("user_anes", null)).toEqual({
      allowed: false,
      reason: "not_found",
    });

    expect(
      canRespondToFriendRequest("user_anes", {
        ...pendingEdge,
        status: "accepted",
      })
    ).toEqual({
      allowed: false,
      reason: "not_pending",
    });
  });

  it("validates decision payloads strictly", () => {
    expect(
      friendRequestDecisionSchema.parse({
        friendshipId: "fr_123",
        decision: "accept",
      })
    ).toEqual({ friendshipId: "fr_123", decision: "accept" });

    expect(() =>
      friendRequestDecisionSchema.parse({
        friendshipId: "fr_123",
        decision: "delete",
      })
    ).toThrow();
  });
});
