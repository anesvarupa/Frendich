import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AvatarTone } from "@/components/ui/avatar";
import { getDb } from "@/db";
import { user as userTable } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { DEMO_COOKIE_NAME, DEMO_VIEWER } from "@/lib/demo-mode";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  friendCode: string;
  bio: string | null;
  avatarTone: AvatarTone;
  image: string | null;
  isDemo?: boolean;
}

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

export async function hasSessionCookie(): Promise<boolean> {
  const cookieStore = await cookies();
  return SESSION_COOKIE_NAMES.some((name) =>
    Boolean(cookieStore.get(name)?.value)
  );
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const requestHeaders = await headers();
  const sessionResult = await getAuth().api.getSession({
    headers: requestHeaders,
  });

  if (sessionResult?.user?.id) {
    const rows = await getDb()
      .select({
        id: userTable.id,
        name: userTable.name,
        email: userTable.email,
        friendCode: userTable.friendCode,
        bio: userTable.bio,
        avatarTone: userTable.avatarTone,
        image: userTable.image,
      })
      .from(userTable)
      .where(eq(userTable.id, sessionResult.user.id))
      .limit(1);

    const row = rows[0];
    if (row) {
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        friendCode: row.friendCode,
        bio: row.bio,
        avatarTone: row.avatarTone,
        image: row.image,
      };
    }
  }

  const cookieStore = await cookies();
  if (cookieStore.get(DEMO_COOKIE_NAME)?.value === "1") {
    return DEMO_VIEWER;
  }

  return null;
}

export async function requireCurrentUser(): Promise<AuthenticatedUser> {
  const currentUser = await getCurrentUser();
  if (currentUser) {
    return currentUser;
  }

  if (await hasSessionCookie()) {
    redirect("/session-expired");
  }

  redirect("/sign-in");
}
