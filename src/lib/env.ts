import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .url("DATABASE_URL must be a valid PostgreSQL connection URL."),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters long."),
  BETTER_AUTH_URL: z
    .string()
    .url("BETTER_AUTH_URL must be a valid application URL."),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(
  input: Record<string, string | undefined>
): AppEnv {
  return envSchema.parse(input);
}

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}
