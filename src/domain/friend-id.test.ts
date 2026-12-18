import { describe, expect, it } from "vitest";
import {
  FRIEND_ID_INCOMPLETE_MESSAGE,
  friendIdSchema,
  generateFriendId,
  isValidFriendId,
  normalizeFriendId,
  parseFriendId,
  resolveFriendLookupOutcome,
  type FriendPreview,
} from "@/domain/friend-id";

const lejla: FriendPreview = {
  id: "user_lejla",
  name: "Lejla Hadžić",
  friendCode: "FR-8P4D6R",
  bio: "Morning coffee and long walks.",
};

describe("Friend ID formatting & parsing", () => {
  it("normalizes surrounding whitespace and lowercase input", () => {
    expect(normalizeFriendId("  fr-8p4d6r ")).toBe("FR-8P4D6R");
    expect(isValidFriendId("fr-7k2m9p")).toBe(true);
    expect(parseFriendId(" fr-7k2m9p ")).toEqual({
      ok: true,
      value: "FR-7K2M9P",
    });
    expect(friendIdSchema.parse("fr-8p4d6r")).toBe("FR-8P4D6R");
  });

  it("rejects partial IDs, names, and empty input with exact Figma D42 copy", () => {
    for (const invalid of ["", "FR-8P4", "FR-8P4D6R9", "Amar", "8P4D6R"]) {
      expect(parseFriendId(invalid)).toEqual({
        ok: false,
        code: "incomplete",
        message: FRIEND_ID_INCOMPLETE_MESSAGE,
      });
    }
    expect(() => friendIdSchema.parse("FR-8P4")).toThrow(
      FRIEND_ID_INCOMPLETE_MESSAGE
    );
  });

  it("generates valid FR-XXXXXX codes without confusing characters (0, 1, I, L, O)", () => {
    for (let i = 0; i < 30; i += 1) {
      const id = generateFriendId();
      expect(isValidFriendId(id)).toBe(true);
      const suffix = id.slice(3);
      expect(suffix).not.toMatch(/[01ILO]/);
    }
  });
});

describe("resolveFriendLookupOutcome", () => {
  const baseParams = {
    viewerId: "user_anes",
    viewerFriendCode: "FR-7K2M9P",
  };

  it("handles incomplete, own ID, and no match states", () => {
    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-8P4",
        matchedPerson: null,
        connection: "none",
      })
    ).toEqual({ kind: "incomplete", message: FRIEND_ID_INCOMPLETE_MESSAGE });

    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "fr-7k2m9p",
        matchedPerson: null,
        connection: "none",
      })
    ).toEqual({ kind: "own_id", friendCode: "FR-7K2M9P" });

    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-9Z9Z9Z",
        matchedPerson: null,
        connection: "none",
      })
    ).toEqual({ kind: "no_match", friendCode: "FR-9Z9Z9Z" });
  });

  it("handles match, already friends, incoming request, and outgoing request states", () => {
    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-8P4D6R",
        matchedPerson: lejla,
        connection: "none",
      })
    ).toEqual({ kind: "match", person: lejla });

    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-8P4D6R",
        matchedPerson: lejla,
        connection: "accepted",
      })
    ).toEqual({ kind: "already_friends", person: lejla });

    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-8P4D6R",
        matchedPerson: lejla,
        connection: "incoming_pending",
      })
    ).toEqual({ kind: "incoming_request", person: lejla });

    expect(
      resolveFriendLookupOutcome({
        ...baseParams,
        rawInput: "FR-8P4D6R",
        matchedPerson: lejla,
        connection: "outgoing_pending",
      })
    ).toEqual({ kind: "outgoing_request", person: lejla });
  });
});
