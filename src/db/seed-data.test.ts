import { describe, expect, it } from "vitest";
import { validateAnswer } from "@/domain/answer";
import { isValidFriendId } from "@/domain/friend-id";
import { buildSeedDataset } from "@/db/seed-data";

describe("buildSeedDataset", () => {
  const dataset = buildSeedDataset(new Date("2026-12-10T12:00:00.000Z"));

  it("provides unique emails and valid permanent Friend IDs for all demo users", () => {
    const emails = new Set(dataset.users.map((u) => u.email));
    const codes = new Set(dataset.users.map((u) => u.friendCode));

    expect(emails.size).toBe(dataset.users.length);
    expect(codes.size).toBe(dataset.users.length);

    for (const demoUser of dataset.users) {
      expect(isValidFriendId(demoUser.friendCode)).toBe(true);
    }
  });

  it("provides valid question dates and open windows", () => {
    const dates = new Set(dataset.questions.map((q) => q.questionDate));
    expect(dates.size).toBe(dataset.questions.length);

    for (const question of dataset.questions) {
      expect(question.opensAt.getTime()).toBeLessThan(
        question.closesAt.getTime()
      );
    }
  });

  it("ensures every seeded answer satisfies domain length rules and references valid users/questions", () => {
    const userIds = new Set(dataset.users.map((u) => u.id));
    const questionIds = new Set(dataset.questions.map((q) => q.id));

    for (const item of dataset.answers) {
      expect(userIds.has(item.userId)).toBe(true);
      expect(questionIds.has(item.questionId)).toBe(true);
      expect(validateAnswer(item.body).ok).toBe(true);
    }
  });

  it("ensures every seeded friendship has distinct pairKey and valid endpoints", () => {
    const userIds = new Set(dataset.users.map((u) => u.id));
    const pairKeys = new Set(dataset.friendships.map((f) => f.pairKey));

    expect(pairKeys.size).toBe(dataset.friendships.length);
    for (const edge of dataset.friendships) {
      expect(userIds.has(edge.requesterId)).toBe(true);
      expect(userIds.has(edge.addresseeId)).toBe(true);
      expect(edge.requesterId).not.toBe(edge.addresseeId);
    }
  });
});
