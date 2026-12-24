import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { user as userTable } from "@/db/schema";
import type { AvatarTone } from "@/components/ui/avatar";
import { getAuth } from "@/lib/auth";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  friendCode: string;
  bio: string | null;
  avatarTone: AvatarTone;
  image: string | null;
}

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

export async function hasSessionCookie(): Promise<boolean> {
  const cookieStore = await cookies();
  return SESSION_COOKIE_NAMES.some((name) => Boolean(cookieStore.get(name)?.value));
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const requestHeaders = await headers();
  const sessionResult = await getAuth().api.getSession({
    headers: requestHeaders,
  });

  if (!sessionResult?.user?.id) {
    return null;
  }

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
  if (!row) {
    return null;
  }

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
