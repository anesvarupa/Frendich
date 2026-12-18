import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type AppDatabase = NeonHttpDatabase<typeof schema>;

let cachedDb: AppDatabase | null = null;

export function createDb(databaseUrl: string): AppDatabase {
  if (!databaseUrl.trim()) {
    throw new Error(
      "DATABASE_URL is missing. Add your Neon PostgreSQL URL to .env.local."
    );
  }
  const client = neon(databaseUrl);
  return drizzle(client, { schema });
}

export function getDb(): AppDatabase {
  if (!cachedDb) {
    cachedDb = createDb(process.env.DATABASE_URL ?? "");
  }
  return cachedDb;
}
