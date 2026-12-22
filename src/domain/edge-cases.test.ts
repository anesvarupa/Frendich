import { describe, expect, it } from "vitest";
import {
  ANSWER_MAX_LENGTH,
  isQuestionOpen,
  validateAnswer,
} from "@/domain/answer";
import { resolveFriendLookupOutcome } from "@/domain/friend-id";
import { canRespondToFriendRequest } from "@/domain/friendship-auth";
import { filterVisibleCircleAnswers } from "@/lib/answers-data";
import { classifyFriendshipEdge } from "@/lib/friends-data";
import {
  formatSarajevoTimeLabel,
  getSarajevoIsoDate,
} from "@/lib/today-data";

describe("Europe/Sarajevo day rollover and DST boundaries", () => {
  it("rolls over to the next local date at 23:00 UTC in winter (CET, UTC+1)", () => {
    expect(getSarajevoIsoDate(new Date("2026-12-22T22:59:59.000Z"))).toBe(
      "2026-12-22"
    );
    expect(getSarajevoIsoDate(new Date("2026-12-22T23:00:00.000Z"))).toBe(
      "2026-12-23"
    );
    expect(formatSarajevoTimeLabel(new Date("2026-12-22T23:05:00.000Z"))).toBe(
      "00:05"
    );
  });

  it("rolls over to the next local date at 22:00 UTC in summer (CEST, UTC+2)", () => {
    expect(getSarajevoIsoDate(new Date("2026-07-15T21:59:59.000Z"))).toBe(
      "2026-07-15"
    );
    expect(getSarajevoIsoDate(new Date("2026-07-15T22:00:00.000Z"))).toBe(
      "2026-07-16"
    );
  });
});

describe("Answer boundary and Unicode edge cases", () => {
  it("preserves multiline Bosnian text while trimming outer whitespace", () => {
    const result = validateAnswer(
      "\n  Jutarnja kafa na balkonu,\npa šetnja pored Miljacke sa društvom.  \n"
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(
        "Jutarnja kafa na balkonu,\npa šetnja pored Miljacke sa društvom."
      );
    }
  });

  it("treats exactly 280 Bosnian diacritic characters as valid and 281 as over-limit", () => {
    const valid280 = "ć".repeat(ANSWER_MAX_LENGTH);
    const invalid281 = "ž".repeat(ANSWER_MAX_LENGTH + 1);

    expect(validateAnswer(valid280).ok).toBe(true);
    expect(validateAnswer(invalid281)).toEqual({
      ok: false,
      code: "too_long",
      message: "Your answer is 1 character over the limit.",
      length: 281,
      overBy: 1,
    });
  });

  it("rejects submissions at the exact millisecond a question closes", () => {
    const closesAt = new Date("2026-12-22T22:59:59.999Z");
    expect(isQuestionOpen(closesAt, new Date("2026-12-22T22:59:59.998Z"))).toBe(
      true
    );
    expect(isQuestionOpen(closesAt, closesAt)).toBe(false);
  });
});

describe("Friend lookup, re-invite after decline, and authorization guards", () => {
  it("allows re-finding a person whose earlier request was declined", () => {
    const edgeStatus = classifyFriendshipEdge("user_anes", {
      requesterId: "user_anes",
      addresseeId: "user_harun",
      status: "declined",
    });
    expect(edgeStatus).toBe("none");

    const outcome = resolveFriendLookupOutcome({
      viewerId: "user_anes",
      viewerFriendCode: "FR-7K2M9P",
      rawInput: " fr-6v9x2w ",
      matchedPerson: {
        id: "user_harun",
        name: "Harun Bilić",
        friendCode: "FR-6V9X2W",
        bio: null,
      },
      connection: edgeStatus,
    });

    expect(outcome.kind).toBe("match");
  });

  it("prevents self-matching even if the caller passes the viewer record", () => {
    const outcome = resolveFriendLookupOutcome({
      viewerId: "user_anes",
      viewerFriendCode: "FR-7K2M9P",
      rawInput: "FR-7K2M9P",
      matchedPerson: {
        id: "user_anes",
        name: "Anes Varupa",
        friendCode: "FR-7K2M9P",
        bio: null,
      },
      connection: "none",
    });

    expect(outcome).toEqual({ kind: "own_id", friendCode: "FR-7K2M9P" });
  });

  it("blocks unauthorized request responses and never leaks pending/stranger answers", () => {
    const pendingEdge = {
      requesterId: "user_lejla",
      addresseeId: "user_anes",
      status: "pending" as const,
    };

    expect(canRespondToFriendRequest("user_lejla", pendingEdge).allowed).toBe(
      false
    );
    expect(canRespondToFriendRequest("user_stranger", pendingEdge).allowed).toBe(
      false
    );

    const visible = filterVisibleCircleAnswers(
      "user_anes",
      [pendingEdge],
      [
        { id: "a1", authorId: "user_lejla", body: "Pending should stay hidden" },
        { id: "a2", authorId: "user_stranger", body: "Stranger hidden" },
      ]
    );
    expect(visible).toEqual([]);
  });
});
