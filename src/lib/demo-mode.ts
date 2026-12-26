import type { AvatarTone } from "@/components/ui/avatar";
import type { ExistingConnectionState } from "@/domain/friend-id";

export const DEMO_COOKIE_NAME = "frendich_demo";
export const DEMO_VIEWER_ID = "demo_guest_viewer";

export interface DemoUserProfile {
  id: string;
  name: string;
  email: string;
  friendCode: string;
  bio: string | null;
  avatarTone: AvatarTone;
  image: string | null;
  isDemo: true;
}

export interface DemoDirectoryPerson {
  id: string;
  friendshipId: string;
  name: string;
  friendCode: string;
  avatarTone: AvatarTone;
  image: string | null;
  bio: string | null;
  connection: ExistingConnectionState;
}

export const DEMO_VIEWER: DemoUserProfile = {
  id: DEMO_VIEWER_ID,
  name: "Anes Varupa",
  email: "guest@frendich.demo",
  friendCode: "FR-7K2M9P",
  bio: "Exploring Frendich in guest demo mode.",
  avatarTone: "sage",
  image: null,
  isDemo: true,
};

export const DEMO_DIRECTORY: readonly DemoDirectoryPerson[] = [
  {
    id: "demo_person_amar",
    friendshipId: "demo_edge_amar",
    name: "Amar",
    friendCode: "FR-4N8T3C",
    avatarTone: "clay",
    image: null,
    bio: "Weekend football and long lunches.",
    connection: "accepted",
  },
  {
    id: "demo_person_lejla",
    friendshipId: "demo_edge_lejla",
    name: "Lejla Hadžić",
    friendCode: "FR-8P4D6R",
    avatarTone: "blush",
    image: null,
    bio: "Morning coffee, books, and quiet walks.",
    connection: "accepted",
  },
  {
    id: "demo_person_harun",
    friendshipId: "demo_edge_harun",
    name: "Harun Bilić",
    friendCode: "FR-6V9X2W",
    avatarTone: "soft",
    image: null,
    bio: "Kafa u gradu i partija bilijara.",
    connection: "incoming_pending",
  },
  {
    id: "demo_person_tarik",
    friendshipId: "demo_edge_tarik",
    name: "Tarik Kovač",
    friendCode: "FR-9M3H5Q",
    avatarTone: "sage",
    image: null,
    bio: "Late-night playlists and mountain hikes.",
    connection: "outgoing_pending",
  },
  {
    id: "demo_person_nadija",
    friendshipId: "demo_edge_nadija",
    name: "Nadija Selimović",
    friendCode: "FR-2W7B4K",
    avatarTone: "blush",
    image: null,
    bio: "Film photography and rainy Sundays.",
    connection: "none",
  },
] as const;

export function isDemoUserId(userId: string): boolean {
  return userId === DEMO_VIEWER_ID;
}

export function findDemoPersonByFriendCode(
  normalizedCode: string
): DemoDirectoryPerson | null {
  return (
    DEMO_DIRECTORY.find((person) => person.friendCode === normalizedCode) ??
    null
  );
}

export function getDemoSampleTimestamps(now: Date = new Date()): {
  viewerAnswerAt: Date;
  amarAnswerAt: Date;
  lejlaAnswerAt: Date;
} {
  const base = now.getTime();
  return {
    viewerAnswerAt: new Date(base - 55 * 60_000),
    amarAnswerAt: new Date(base - 25 * 60_000),
    lejlaAnswerAt: new Date(base - 95 * 60_000),
  };
}

export const DEMO_SAMPLE_ANSWERS = {
  viewer:
    "Slow coffee in the morning, a long walk with friends, and dinner that turns into three hours of talking.",
  amar: "Football with friends in the afternoon, then homemade pita at my parents' place.",
  lejla:
    "Morning coffee on the balcony, a quiet walk along the Miljacka, and zero alarms.",
} as const;
