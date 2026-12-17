import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const validInput = {
  DATABASE_URL: "postgresql://user:password@ep-demo.neon.tech/frendich?sslmode=require",
  BETTER_AUTH_SECRET: "a-very-long-random-secret-key-for-frendich-auth",
  BETTER_AUTH_URL: "http://localhost:3000",
};

describe("parseEnv", () => {
  it("parses valid environment variables", () => {
    const env = parseEnv(validInput);
    expect(env).toEqual(validInput);
  });

  it("rejects a BETTER_AUTH_SECRET shorter than 32 characters", () => {
    expect(() =>
      parseEnv({
        ...validInput,
        BETTER_AUTH_SECRET: "too-short",
      })
    ).toThrow(/32 characters/);
  });

  it("rejects missing or invalid URLs", () => {
    expect(() =>
      parseEnv({
        ...validInput,
        DATABASE_URL: "not-a-url",
      })
    ).toThrow(/DATABASE_URL/);

    expect(() =>
      parseEnv({
        ...validInput,
        BETTER_AUTH_URL: undefined,
      })
    ).toThrow();
  });
});
