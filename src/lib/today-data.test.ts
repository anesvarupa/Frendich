import { describe, expect, it } from "vitest";
import type { DailyQuestionRow } from "@/db/schema";
import {
  formatSarajevoDateLabel,
  formatSarajevoTimeLabel,
  getSarajevoIsoDate,
  selectActiveQuestion,
} from "@/lib/today-data";

const sampleQuestions: DailyQuestionRow[] = [
  {
    id: "q_day_1",
    questionDate: "2026-12-10",
    prompt: "What does your ideal Sunday look like?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit: "Claude Monet, 1868.",
    artworkUrl: null,
    opensAt: new Date("2026-12-10T00:00:00.000Z"),
    closesAt: new Date("2026-12-10T23:59:59.999Z"),
    createdAt: new Date("2026-12-10T00:00:00.000Z"),
  },
  {
    id: "q_day_2",
    questionDate: "2026-12-11",
    prompt: "Which small daily habit quietly makes your week better?",
    artworkTitle: "On the Bank of the Seine, Bennecourt",
    artworkCredit: "Claude Monet, 1868.",
    artworkUrl: null,
    opensAt: new Date("2026-12-11T00:00:00.000Z"),
    closesAt: new Date("2026-12-11T23:59:59.999Z"),
    createdAt: new Date("2026-12-11T00:00:00.000Z"),
  },
];

describe("today-data helpers", () => {
  it("formats dates and times cleanly in Europe/Sarajevo timezone", () => {
    const winterDate = new Date("2026-12-10T09:12:00.000Z"); // 10:12 CET (+1)
    expect(getSarajevoIsoDate(winterDate)).toBe("2026-12-10");
    expect(formatSarajevoTimeLabel(winterDate)).toBe("10:12");
    expect(formatSarajevoDateLabel(winterDate)).toContain("10 December");
  });

  it("picks an exact questionDate match when present", () => {
    const selected = selectActiveQuestion(
      sampleQuestions,
      "2026-12-10",
      new Date("2026-12-10T10:00:00.000Z")
    );
    expect(selected?.id).toBe("q_day_1");
    expect(selected?.artworkUrl).toBe("/art/monet-bennecourt.png");
  });

  it("rotates deterministically by Sarajevo calendar day when today falls outside seeded dates", () => {
    const dayOne = selectActiveQuestion(
      sampleQuestions,
      "2027-03-01",
      new Date("2027-03-01T12:00:00.000Z")
    );
    const dayTwo = selectActiveQuestion(
      sampleQuestions,
      "2027-03-02",
      new Date("2027-03-02T12:00:00.000Z")
    );
    expect(dayOne).not.toBeNull();
    expect(dayTwo).not.toBeNull();
    expect(dayOne?.questionDate).toBe("2027-03-01");
    expect(dayTwo?.questionDate).toBe("2027-03-02");
    expect(dayOne?.id).not.toBe(dayTwo?.id);
  });

  it("returns null when no questions exist", () => {
    expect(selectActiveQuestion([], "2026-12-10")).toBeNull();
  });
});
