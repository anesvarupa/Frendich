import { z } from "zod";
import type { FriendshipRow } from "@/db/schema";

export const friendRequestDecisionSchema = z.object({
  friendshipId: z.string().trim().min(1),
  decision: z.enum(["accept", "decline"]),
});

export type FriendRequestDecision = z.infer<typeof friendRequestDecisionSchema>;

export type RequestAuthorizationResult =
  | { allowed: true }
  | { allowed: false; reason: "not_found" | "forbidden" | "not_pending" };

/**
 * Only the recipient (addressee) of a pending friend request may accept or
 * decline it. The sender or an unrelated user is strictly forbidden.
 */
export function canRespondToFriendRequest(
  viewerId: string,
  friendship: Pick<FriendshipRow, "requesterId" | "addresseeId" | "status"> | null
): RequestAuthorizationResult {
  if (!friendship) {
    return { allowed: false, reason: "not_found" };
  }

  if (friendship.addresseeId !== viewerId) {
    return { allowed: false, reason: "forbidden" };
  }

  if (friendship.status !== "pending") {
    return { allowed: false, reason: "not_pending" };
  }

  return { allowed: true };
}
