"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AvatarTone } from "@/components/ui/avatar";
import { getDb } from "@/db";
import {
  canonicalFriendPairKey,
  friendships,
  user as userTable,
} from "@/db/schema";
import {
  normalizeFriendId,
  resolveFriendLookupOutcome,
} from "@/domain/friend-id";
import { findDemoPersonByFriendCode } from "@/lib/demo-mode";
import { classifyFriendshipEdge } from "@/lib/friends-data";
import { getCurrentUser } from "@/lib/session";

export interface FoundPerson {
  id: string;
  name: string;
  friendCode: string;
  avatarTone: AvatarTone;
  image: string | null;
}

export type FindFriendState =
  | { kind: "idle"; input: string }
  | { kind: "incomplete"; input: string; message: string }
  | { kind: "own_id"; input: string; message: string }
  | { kind: "no_match"; input: string; message: string }
  | { kind: "match"; person: FoundPerson }
  | { kind: "request_sent"; person: FoundPerson }
  | { kind: "already_friends"; person: FoundPerson }
  | { kind: "incoming_request"; person: FoundPerson }
  | { kind: "outgoing_request"; person: FoundPerson }
  | { kind: "error"; input: string; message: string };

export async function findFriendAction(
  _previousState: FindFriendState,
  formData: FormData
): Promise<FindFriendState> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  const intent = String(formData.get("intent") ?? "lookup");

  if (intent === "reset") {
    return { kind: "idle", input: "" };
  }

  if (currentUser.isDemo) {
    if (intent === "send_request") {
      return {
        kind: "error",
        input: "",
        message:
          "Demo mode is read-only. Create a free account to send friend requests.",
      };
    }

    const rawInput = String(formData.get("friendId") ?? "");
    const normalized = normalizeFriendId(rawInput);
    const demoPerson =
      normalized.length > 0 ? findDemoPersonByFriendCode(normalized) : null;

    const outcome = resolveFriendLookupOutcome({
      viewerId: currentUser.id,
      viewerFriendCode: currentUser.friendCode,
      rawInput,
      matchedPerson: demoPerson
        ? {
            id: demoPerson.id,
            name: demoPerson.name,
            friendCode: demoPerson.friendCode,
            bio: demoPerson.bio,
          }
        : null,
      connection: demoPerson?.connection ?? "none",
    });

    switch (outcome.kind) {
      case "incomplete":
        return { kind: "incomplete", input: rawInput, message: outcome.message };
      case "own_id":
        return {
          kind: "own_id",
          input: normalized,
          message: "That's your own ID. Enter your friend's ID.",
        };
      case "no_match":
        return {
          kind: "no_match",
          input: normalized,
          message:
            "No match. Ask your friend to copy their ID from their profile.",
        };
      case "already_friends":
        return { kind: "already_friends", person: demoPerson! };
      case "incoming_request":
        return { kind: "incoming_request", person: demoPerson! };
      case "outgoing_request":
        return { kind: "outgoing_request", person: demoPerson! };
      case "match":
        return { kind: "match", person: demoPerson! };
    }
  }

  const db = getDb();

  if (intent === "send_request") {
    const targetUserId = String(formData.get("targetUserId") ?? "").trim();
    if (!targetUserId || targetUserId === currentUser.id) {
      return {
        kind: "error",
        input: "",
        message: "We couldn't send that request. Try searching again.",
      };
    }

    try {
      const targetRows = await db
        .select({
          id: userTable.id,
          name: userTable.name,
          friendCode: userTable.friendCode,
          avatarTone: userTable.avatarTone,
          image: userTable.image,
        })
        .from(userTable)
        .where(eq(userTable.id, targetUserId))
        .limit(1);

      const target = targetRows[0];
      if (!target) {
        return {
          kind: "no_match",
          input: "",
          message: "No match. Ask your friend to copy their ID from their profile.",
        };
      }

      const pairKey = canonicalFriendPairKey(currentUser.id, target.id);
      const existingRows = await db
        .select({
          id: friendships.id,
          requesterId: friendships.requesterId,
          addresseeId: friendships.addresseeId,
          status: friendships.status,
        })
        .from(friendships)
        .where(eq(friendships.pairKey, pairKey))
        .limit(1);

      const existing = existingRows[0] ?? null;
      const connection = classifyFriendshipEdge(currentUser.id, existing);

      if (connection === "accepted") {
        return { kind: "already_friends", person: target };
      }
      if (connection === "incoming_pending") {
        return { kind: "incoming_request", person: target };
      }
      if (connection === "outgoing_pending") {
        return { kind: "outgoing_request", person: target };
      }

      if (existing && existing.status === "declined") {
        await db
          .update(friendships)
          .set({
            requesterId: currentUser.id,
            addresseeId: target.id,
            status: "pending",
            updatedAt: new Date(),
          })
          .where(eq(friendships.id, existing.id));
      } else {
        await db.insert(friendships).values({
          id: `fr_${randomUUID()}`,
          requesterId: currentUser.id,
          addresseeId: target.id,
          pairKey,
          status: "pending",
        });
      }

      revalidatePath("/friends");
      revalidatePath("/activity");
      revalidatePath("/today");

      return {
        kind: "request_sent",
        person: target,
      };
    } catch {
      return {
        kind: "error",
        input: "",
        message: "Couldn't send your friend request. Check your connection and try again.",
      };
    }
  }

  // Exact Friend ID lookup
  const rawInput = String(formData.get("friendId") ?? "");
  const normalized = normalizeFriendId(rawInput);

  try {
    const matchedRows =
      normalized.length > 0
        ? await db
            .select({
              id: userTable.id,
              name: userTable.name,
              friendCode: userTable.friendCode,
              avatarTone: userTable.avatarTone,
              image: userTable.image,
              bio: userTable.bio,
            })
            .from(userTable)
            .where(eq(userTable.friendCode, normalized))
            .limit(1)
        : [];

    const matchedRow = matchedRows[0] ?? null;

    let connection: ReturnType<typeof classifyFriendshipEdge> = "none";
    if (matchedRow && matchedRow.id !== currentUser.id) {
      const pairKey = canonicalFriendPairKey(currentUser.id, matchedRow.id);
      const edgeRows = await db
        .select({
          requesterId: friendships.requesterId,
          addresseeId: friendships.addresseeId,
          status: friendships.status,
        })
        .from(friendships)
        .where(eq(friendships.pairKey, pairKey))
        .limit(1);

      connection = classifyFriendshipEdge(currentUser.id, edgeRows[0] ?? null);
    }

    const outcome = resolveFriendLookupOutcome({
      viewerId: currentUser.id,
      viewerFriendCode: currentUser.friendCode,
      rawInput,
      matchedPerson: matchedRow
        ? {
            id: matchedRow.id,
            name: matchedRow.name,
            friendCode: matchedRow.friendCode,
            bio: matchedRow.bio,
          }
        : null,
      connection,
    });

    switch (outcome.kind) {
      case "incomplete":
        return {
          kind: "incomplete",
          input: rawInput,
          message: outcome.message,
        };
      case "own_id":
        return {
          kind: "own_id",
          input: normalized,
          message: "That's your own ID. Enter your friend's ID.",
        };
      case "no_match":
        return {
          kind: "no_match",
          input: normalized,
          message:
            "No match. Ask your friend to copy their ID from their profile.",
        };
      case "already_friends":
        return {
          kind: "already_friends",
          person: {
            id: matchedRow!.id,
            name: matchedRow!.name,
            friendCode: matchedRow!.friendCode,
            avatarTone: matchedRow!.avatarTone,
            image: matchedRow!.image,
          },
        };
      case "incoming_request":
        return {
          kind: "incoming_request",
          person: {
            id: matchedRow!.id,
            name: matchedRow!.name,
            friendCode: matchedRow!.friendCode,
            avatarTone: matchedRow!.avatarTone,
            image: matchedRow!.image,
          },
        };
      case "outgoing_request":
        return {
          kind: "outgoing_request",
          person: {
            id: matchedRow!.id,
            name: matchedRow!.name,
            friendCode: matchedRow!.friendCode,
            avatarTone: matchedRow!.avatarTone,
            image: matchedRow!.image,
          },
        };
      case "match":
        return {
          kind: "match",
          person: {
            id: matchedRow!.id,
            name: matchedRow!.name,
            friendCode: matchedRow!.friendCode,
            avatarTone: matchedRow!.avatarTone,
            image: matchedRow!.image,
          },
        };
    }
  } catch {
    return {
      kind: "error",
      input: rawInput,
      message: "Couldn't search right now. Check your connection and try again.",
    };
  }
}
