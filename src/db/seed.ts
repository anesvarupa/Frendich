import { config } from "dotenv";
import { createDb } from "./index";
import { answers, dailyQuestions, friendships, user } from "./schema";
import { buildSeedDataset } from "./seed-data";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  const db = createDb(databaseUrl);
  const dataset = buildSeedDataset();

  await db.insert(user).values(dataset.users).onConflictDoNothing();
  await db
    .insert(dailyQuestions)
    .values(dataset.questions)
    .onConflictDoNothing();
  await db
    .insert(friendships)
    .values(dataset.friendships)
    .onConflictDoNothing();
  await db.insert(answers).values(dataset.answers).onConflictDoNothing();

  console.log(
    `Seeded Frendich demo dataset (idempotent): ${dataset.users.length} users, ${dataset.questions.length} daily questions, ${dataset.friendships.length} friendships, ${dataset.answers.length} answers.`
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to seed database: ${message}`);
  process.exit(1);
});
