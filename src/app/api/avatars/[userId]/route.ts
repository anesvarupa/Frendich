import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getDb } from "@/db";
import { userAvatars } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (currentUser.isDemo) {
    return new Response("Forbidden", { status: 403 });
  }

  const { userId } = await context.params;
  if (!userId || userId.length > 128) {
    return new Response("Not found", { status: 404 });
  }

  const rows = await getDb()
    .select({
      mimeType: userAvatars.mimeType,
      dataBase64: userAvatars.dataBase64,
    })
    .from(userAvatars)
    .where(eq(userAvatars.userId, userId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return new Response("Not found", { status: 404 });
  }

  const binary = Buffer.from(row.dataBase64, "base64");
  const hasVersionParam = request.nextUrl.searchParams.has("v");

  return new Response(binary, {
    status: 200,
    headers: {
      "Content-Type": row.mimeType,
      "Content-Length": String(binary.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": hasVersionParam
        ? "private, max-age=31536000, immutable"
        : "private, max-age=60",
    },
  });
}
