import { describe, expect, it } from "vitest";
import {
  classifyFriendshipEdge,
  extractAcceptedFriendIds,
} from "@/lib/friends-data";

describe("friends-data helpers", () => {
  it("classifies friendship edges relative to the signed-in viewer", () => {
    expect(classifyFriendshipEdge("u_me", null)).toBe("none");

    expect(
      classifyFriendshipEdge("u_me", {
        requesterId: "u_me",
        addresseeId: "u_other",
        status: "declined",
      })
    ).toBe("none");

    expect(
      classifyFriendshipEdge("u_me", {
        requesterId: "u_other",
        addresseeId: "u_me",
        status: "accepted",
      })
    ).toBe("accepted");

    expect(
      classifyFriendshipEdge("u_me", {
        requesterId: "u_other",
        addresseeId: "u_me",
        status: "pending",
      })
    ).toBe("incoming_pending");

    expect(
      classifyFriendshipEdge("u_me", {
        requesterId: "u_me",
        addresseeId: "u_other",
        status: "pending",
      })
    ).toBe("outgoing_pending");
  });

  it("extracts only accepted friend IDs from bidirectional edges", () => {
    const ids = extractAcceptedFriendIds("u_me", [
      { requesterId: "u_me", addresseeId: "u_amar", status: "accepted" },
      { requesterId: "u_lejla", addresseeId: "u_me", status: "pending" },
      { requesterId: "u_harun", addresseeId: "u_me", status: "declined" },
      { requesterId: "u_ema", addresseeId: "u_me", status: "accepted" },
    ]);

    expect(ids).toEqual(["u_amar", "u_ema"]);
  });
});
