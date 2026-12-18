import { describe, expect, it } from "vitest";
import {
  ANSWER_MAX_LENGTH,
  answerBodySchema,
  countUnicodeCodePoints,
  isQuestionOpen,
  validateAnswer,
} from "@/domain/answer";

describe("validateAnswer", () => {
  it("rejects empty and whitespace-only answers", () => {
    expect(validateAnswer("")).toEqual({
      ok: false,
      code: "empty",
      message: "Write an answer before sharing.",
      length: 0,
    });

    expect(validateAnswer("   \n\t  ")).toEqual({
      ok: false,
      code: "empty",
      message: "Write an answer before sharing.",
      length: 0,
    });
  });

  it("accepts 1 character, Bosnian diacritics, and exact 280-character boundary", () => {
    const single = validateAnswer("  A  ");
    expect(single).toEqual({ ok: true, value: "A", length: 1 });

    const bosnian = validateAnswer("Kafa sa prijateljima i šetnja pored rijeke, bez žurbe.");
    expect(bosnian.ok).toBe(true);

    const exact280 = "a".repeat(ANSWER_MAX_LENGTH);
    expect(validateAnswer(exact280)).toEqual({
      ok: true,
      value: exact280,
      length: 280,
    });
  });

  it("counts emoji as Unicode code points rather than UTF-16 surrogate pairs", () => {
    const emoji280 = "🎉".repeat(ANSWER_MAX_LENGTH);
    expect(emoji280.length).toBe(560); // UTF-16 code units
    expect(countUnicodeCodePoints(emoji280)).toBe(280);
    expect(validateAnswer(emoji280).ok).toBe(true);

    const emoji281 = "🎉".repeat(ANSWER_MAX_LENGTH + 1);
    expect(validateAnswer(emoji281)).toEqual({
      ok: false,
      code: "too_long",
      message: "Your answer is 1 character over the limit.",
      length: 281,
      overBy: 1,
    });
  });

  it("formats plural over-limit copy matching Figma D34", () => {
    const over28 = "x".repeat(308);
    expect(validateAnswer(over28)).toEqual({
      ok: false,
      code: "too_long",
      message: "Your answer is 28 characters over the limit.",
      length: 308,
      overBy: 28,
    });
  });

  it("validates consistently through answerBodySchema", () => {
    expect(answerBodySchema.parse("  Sunday lunch with friends.  ")).toBe(
      "Sunday lunch with friends."
    );
    expect(() => answerBodySchema.parse("   ")).toThrow(
      /Write an answer before sharing/
    );
    expect(() => answerBodySchema.parse("x".repeat(281))).toThrow(
      /1 character over the limit/
    );
  });
});

describe("isQuestionOpen", () => {
  it("returns true strictly before closesAt and false at or after closesAt", () => {
    const closesAt = new Date("2026-12-10T23:59:59.000Z");
    expect(isQuestionOpen(closesAt, new Date("2026-12-10T23:59:58.999Z"))).toBe(
      true
    );
    expect(isQuestionOpen(closesAt, new Date("2026-12-10T23:59:59.000Z"))).toBe(
      false
    );
    expect(isQuestionOpen(closesAt, new Date("2026-12-11T00:00:00.000Z"))).toBe(
      false
    );
  });
});
