import { config } from "dotenv";
import { eq } from "drizzle-orm";
import {
  DAILY_PROMPTS,
  getArtworkForPromptIndex,
} from "./daily-catalog";
import { createDb } from "./index";
import {
  answers,
  dailyQuestions,
  friendships,
  user,
  type NewDailyQuestionRow,
} from "./schema";
import {
  addUtcDays,
  buildSeedDataset,
  endOfUtcDay,
  formatIsoDate,
  startOfUtcDay,
} from "./seed-data";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  const db = createDb(databaseUrl);
  const now = new Date();
  const dataset = buildSeedDataset(now);

  await db.insert(user).values(dataset.users).onConflictDoNothing();

  // Inspect existing daily questions so we preserve existing rows/answers,
  // backfill missing artwork URLs, and schedule newly added questions starting today.
  const existingQuestions = await db
    .select({
      id: dailyQuestions.id,
      questionDate: dailyQuestions.questionDate,
      artworkUrl: dailyQuestions.artworkUrl,
    })
    .from(dailyQuestions);

  const existingIds = new Set(existingQuestions.map((row) => row.id));
  const occupiedDates = new Set(
    existingQuestions.map((row) => row.questionDate)
  );

  let updatedArtworkCount = 0;
  for (const row of existingQuestions) {
    if (row.artworkUrl !== null) {
      continue;
    }
    const promptIndex = DAILY_PROMPTS.findIndex((item) => item.id === row.id);
    if (promptIndex === -1) {
      continue;
    }
    const artwork = getArtworkForPromptIndex(promptIndex);
    await db
      .update(dailyQuestions)
      .set({
        artworkTitle: artwork.title,
        artworkCredit: artwork.credit,
        artworkUrl: artwork.url,
      })
      .where(eq(dailyQuestions.id, row.id));
    updatedArtworkCount += 1;
  }

  const questionsToInsert: NewDailyQuestionRow[] = [];
  let cursorDayOffset = 0;

  for (const candidate of dataset.questions) {
    if (existingIds.has(candidate.id)) {
      continue;
    }

    let scheduledDay = addUtcDays(now, cursorDayOffset);
    let scheduledIso = formatIsoDate(scheduledDay);
    while (occupiedDates.has(scheduledIso)) {
      cursorDayOffset += 1;
      scheduledDay = addUtcDays(now, cursorDayOffset);
      scheduledIso = formatIsoDate(scheduledDay);
    }

    occupiedDates.add(scheduledIso);
    cursorDayOffset += 1;

    questionsToInsert.push({
      ...candidate,
      questionDate: scheduledIso,
      opensAt: startOfUtcDay(scheduledDay),
      closesAt: endOfUtcDay(scheduledDay),
    });
  }

  if (questionsToInsert.length > 0) {
    await db
      .insert(dailyQuestions)
      .values(questionsToInsert)
      .onConflictDoNothing();
  }

  await db
    .insert(friendships)
    .values(dataset.friendships)
    .onConflictDoNothing();
  await db.insert(answers).values(dataset.answers).onConflictDoNothing();

  console.log(
    `Seeded Frendich dataset (idempotent): ${dataset.users.length} demo users ensured, ${questionsToInsert.length} new daily questions inserted, ${updatedArtworkCount} existing questions backfilled with artwork (${existingIds.size + questionsToInsert.length} total questions).`
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to seed database: ${message}`);
  process.exit(1);
});
