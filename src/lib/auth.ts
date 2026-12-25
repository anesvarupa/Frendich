import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { allocateUniqueFriendCode, pickAvatarTone } from "@/domain/auth";

function resolveAuthOrigins(): { baseURL: string; trustedOrigins: string[] } {
  const configured = process.env.BETTER_AUTH_URL?.trim();
  const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : undefined;
  const previewUrl = process.env.VERCEL_URL?.trim()
    ? `https://${process.env.VERCEL_URL.trim()}`
    : undefined;

  const baseURL = configured || productionUrl || previewUrl || "http://localhost:3000";
  const trustedOrigins = Array.from(
    new Set(
      [baseURL, configured, productionUrl, previewUrl].filter(
        (value): value is string => Boolean(value)
      )
    )
  );

  return { baseURL, trustedOrigins };
}

function createAuthInstance() {
  const db = getDb();
  const { baseURL, trustedOrigins } = resolveAuthOrigins();

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins,
    rateLimit: {
      enabled: process.env.NODE_ENV === "production",
      window: 60,
      max: 100,
    },
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    user: {
      additionalFields: {
        friendCode: {
          type: "string",
          required: false,
          input: false,
        },
        bio: {
          type: "string",
          required: false,
          input: false,
        },
        avatarTone: {
          type: "string",
          required: false,
          defaultValue: "sage",
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (incomingUser) => {
            const friendCode = await allocateUniqueFriendCode(
              async (candidate) => {
                const existing = await db
                  .select({ id: schema.user.id })
                  .from(schema.user)
                  .where(eq(schema.user.friendCode, candidate))
                  .limit(1);
                return existing.length > 0;
              }
            );

            return {
              data: {
                ...incomingUser,
                friendCode,
                avatarTone: pickAvatarTone(incomingUser.email),
              },
            };
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type AuthInstance = ReturnType<typeof createAuthInstance>;

let cachedAuth: AuthInstance | null = null;

export function getAuth(): AuthInstance {
  if (!cachedAuth) {
    cachedAuth = createAuthInstance();
  }
  return cachedAuth;
}
