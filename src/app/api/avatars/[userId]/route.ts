import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getDb } from "@/db";
import { userAvatars } from "@/db/schema";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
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
        ? "public, max-age=31536000, immutable"
        : "public, max-age=60",
    },
  });
}
