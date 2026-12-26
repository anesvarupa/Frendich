import { eq, inArray, or } from "drizzle-orm";
import type { AvatarTone } from "@/components/ui/avatar";
import { getDb } from "@/db";
import { friendships, user as userTable, type FriendshipRow } from "@/db/schema";
import type { ExistingConnectionState } from "@/domain/friend-id";
import { DEMO_DIRECTORY, isDemoUserId } from "@/lib/demo-mode";

export interface FriendPersonItem {
  id: string;
  friendshipId: string;
  name: string;
  friendCode: string;
  avatarTone: AvatarTone;
  image: string | null;
  bio: string | null;
}

export interface FriendsPageData {
  acceptedFriends: FriendPersonItem[];
  outgoingRequests: FriendPersonItem[];
  incomingRequests: FriendPersonItem[];
}

export function classifyFriendshipEdge(
  viewerId: string,
  edge: Pick<FriendshipRow, "requesterId" | "addresseeId" | "status"> | null
): ExistingConnectionState {
  if (!edge || edge.status === "declined") {
    return "none";
  }
  if (edge.status === "accepted") {
    return "accepted";
  }
  if (edge.addresseeId === viewerId) {
    return "incoming_pending";
  }
  return "outgoing_pending";
}

export function extractAcceptedFriendIds(
  viewerId: string,
  edges: readonly Pick<FriendshipRow, "requesterId" | "addresseeId" | "status">[]
): string[] {
  return edges
    .filter((edge) => edge.status === "accepted")
    .map((edge) =>
      edge.requesterId === viewerId ? edge.addresseeId : edge.requesterId
    );
}

export async function getFriendsPageData(
  viewerId: string
): Promise<FriendsPageData> {
  if (isDemoUserId(viewerId)) {
    const toItem = (person: (typeof DEMO_DIRECTORY)[number]): FriendPersonItem => ({
      id: person.id,
      friendshipId: person.friendshipId,
      name: person.name,
      friendCode: person.friendCode,
      avatarTone: person.avatarTone,
      image: person.image,
      bio: person.bio,
    });

    const byName = (a: FriendPersonItem, b: FriendPersonItem) =>
      a.name.localeCompare(b.name, "bs");

    return {
      acceptedFriends: DEMO_DIRECTORY.filter(
        (p) => p.connection === "accepted"
      )
        .map(toItem)
        .sort(byName),
      outgoingRequests: DEMO_DIRECTORY.filter(
        (p) => p.connection === "outgoing_pending"
      )
        .map(toItem)
        .sort(byName),
      incomingRequests: DEMO_DIRECTORY.filter(
        (p) => p.connection === "incoming_pending"
      )
        .map(toItem)
        .sort(byName),
    };
  }

  const db = getDb();

  const edges = await db
    .select({
      id: friendships.id,
      requesterId: friendships.requesterId,
      addresseeId: friendships.addresseeId,
      status: friendships.status,
    })
    .from(friendships)
    .where(
      or(
        eq(friendships.requesterId, viewerId),
        eq(friendships.addresseeId, viewerId)
      )
    );

  const activeEdges = edges.filter((edge) => edge.status !== "declined");
  if (activeEdges.length === 0) {
    return {
      acceptedFriends: [],
      outgoingRequests: [],
      incomingRequests: [],
    };
  }

  const otherUserIds = Array.from(
    new Set(
      activeEdges.map((edge) =>
        edge.requesterId === viewerId ? edge.addresseeId : edge.requesterId
      )
    )
  );

  const people = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      friendCode: userTable.friendCode,
      avatarTone: userTable.avatarTone,
      image: userTable.image,
      bio: userTable.bio,
    })
    .from(userTable)
    .where(inArray(userTable.id, otherUserIds));

  const peopleById = new Map(people.map((person) => [person.id, person]));

  const acceptedFriends: FriendPersonItem[] = [];
  const outgoingRequests: FriendPersonItem[] = [];
  const incomingRequests: FriendPersonItem[] = [];

  for (const edge of activeEdges) {
    const otherId =
      edge.requesterId === viewerId ? edge.addresseeId : edge.requesterId;
    const person = peopleById.get(otherId);
    if (!person) {
      continue;
    }

    const item: FriendPersonItem = {
      id: person.id,
      friendshipId: edge.id,
      name: person.name,
      friendCode: person.friendCode,
      avatarTone: person.avatarTone,
      image: person.image,
      bio: person.bio,
    };

    if (edge.status === "accepted") {
      acceptedFriends.push(item);
    } else if (edge.requesterId === viewerId) {
      outgoingRequests.push(item);
    } else {
      incomingRequests.push(item);
    }
  }

  const byName = (a: FriendPersonItem, b: FriendPersonItem) =>
    a.name.localeCompare(b.name, "bs");

  acceptedFriends.sort(byName);
  outgoingRequests.sort(byName);
  incomingRequests.sort(byName);

  return {
    acceptedFriends,
    outgoingRequests,
    incomingRequests,
  };
}
