import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { allocateUniqueFriendCode, pickAvatarTone } from "@/domain/auth";

function createAuthInstance() {
  const db = getDb();

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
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
