import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DAILY_ARTWORKS, DAILY_PROMPTS } from "@/db/daily-catalog";
import { buildSeedDataset } from "@/db/seed-data";
import { validateAnswer } from "@/domain/answer";
import { isValidFriendId } from "@/domain/friend-id";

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

  it("provides 100 unique daily questions with valid dates, open windows, and bundled artworks", () => {
    expect(DAILY_PROMPTS.length).toBe(100);
    expect(DAILY_ARTWORKS.length).toBeGreaterThanOrEqual(12);
    expect(dataset.questions.length).toBe(100);

    const ids = new Set(dataset.questions.map((q) => q.id));
    const dates = new Set(dataset.questions.map((q) => q.questionDate));
    const prompts = new Set(dataset.questions.map((q) => q.prompt));

    expect(ids.size).toBe(dataset.questions.length);
    expect(dates.size).toBe(dataset.questions.length);
    expect(prompts.size).toBe(dataset.questions.length);

    for (let index = 0; index < dataset.questions.length; index += 1) {
      const question = dataset.questions[index]!;
      expect(question.opensAt.getTime()).toBeLessThan(
        question.closesAt.getTime()
      );
      expect(question.artworkUrl).toMatch(/^\/art\/.+\.(png|jpg|webp)$/);

      // Ensure consecutive days never repeat the same painting.
      if (index > 0) {
        const previous = dataset.questions[index - 1]!;
        expect(question.artworkUrl).not.toBe(previous.artworkUrl);
      }
    }

    // Verify every referenced painting file actually exists on disk under public/art/.
    for (const artwork of DAILY_ARTWORKS) {
      const diskPath = path.join(process.cwd(), "public", artwork.url);
      expect(existsSync(diskPath)).toBe(true);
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
