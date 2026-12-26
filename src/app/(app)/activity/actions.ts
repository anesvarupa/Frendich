"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { friendships, user as userTable } from "@/db/schema";
import {
  canRespondToFriendRequest,
  friendRequestDecisionSchema,
} from "@/domain/friendship-auth";
import { getCurrentUser } from "@/lib/session";

export type ActivityActionState =
  | { status: "idle" }
  | { status: "accepted"; personName: string }
  | { status: "declined"; personName: string }
  | { status: "error"; message: string };

export async function respondToFriendRequestAction(
  _previousState: ActivityActionState,
  formData: FormData
): Promise<ActivityActionState> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  if (currentUser.isDemo) {
    return {
      status: "error",
      message:
        "Demo mode is read-only. Create a free account to accept or decline friend requests.",
    };
  }

  const parsed = friendRequestDecisionSchema.safeParse({
    friendshipId: String(formData.get("friendshipId") ?? ""),
    decision: String(formData.get("decision") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Invalid request action. Refresh the page and try again.",
    };
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: friendships.id,
        requesterId: friendships.requesterId,
        addresseeId: friendships.addresseeId,
        status: friendships.status,
        requesterName: userTable.name,
      })
      .from(friendships)
      .innerJoin(userTable, eq(friendships.requesterId, userTable.id))
      .where(eq(friendships.id, parsed.data.friendshipId))
      .limit(1);

    const target = rows[0] ?? null;
    const authCheck = canRespondToFriendRequest(currentUser.id, target);
    if (!authCheck.allowed || !target) {
      return {
        status: "error",
        message: "This friend request is no longer available.",
      };
    }

    const nextStatus =
      parsed.data.decision === "accept" ? "accepted" : "declined";

    const updated = await db
      .update(friendships)
      .set({
        status: nextStatus,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(friendships.id, target.id),
          eq(friendships.addresseeId, currentUser.id),
          eq(friendships.status, "pending")
        )
      )
      .returning({ id: friendships.id });

    if (updated.length === 0) {
      return {
        status: "error",
        message: "This friend request was already handled.",
      };
    }

    revalidatePath("/activity");
    revalidatePath("/friends");
    revalidatePath("/today");
    revalidatePath("/answers");

    return {
      status: nextStatus,
      personName: target.requesterName,
    };
  } catch {
    return {
      status: "error",
      message: "Couldn't update that request. Check your connection and try again.",
    };
  }
}
