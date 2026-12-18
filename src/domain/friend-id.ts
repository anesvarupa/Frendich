import { randomInt } from "node:crypto";
import { z } from "zod";

export const FRIEND_ID_PREFIX = "FR-";
export const FRIEND_ID_CODE_LENGTH = 6;

/**
 * Unambiguous uppercase alphabet (omits 0, 1, I, L, O) so friends never
 * confuse characters when sharing an exact ID out loud or over chat.
 */
export const FRIEND_ID_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const FRIEND_ID_REGEX = /^FR-[A-Z0-9]{6}$/;

export const FRIEND_ID_INCOMPLETE_MESSAGE =
  "Use FR- followed by all six characters.";

export type FriendIdParseResult =
  | {
      ok: true;
      value: string;
    }
  | {
      ok: false;
      code: "incomplete";
      message: string;
    };

export function normalizeFriendId(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidFriendId(raw: string): boolean {
  return FRIEND_ID_REGEX.test(normalizeFriendId(raw));
}

export function parseFriendId(raw: string): FriendIdParseResult {
  const normalized = normalizeFriendId(raw);

  if (!FRIEND_ID_REGEX.test(normalized)) {
    return {
      ok: false,
      code: "incomplete",
      message: FRIEND_ID_INCOMPLETE_MESSAGE,
    };
  }

  return {
    ok: true,
    value: normalized,
  };
}

export const friendIdSchema = z
  .string()
  .transform((value) => normalizeFriendId(value))
  .refine((value) => FRIEND_ID_REGEX.test(value), {
    message: FRIEND_ID_INCOMPLETE_MESSAGE,
  });

export function generateFriendId(): string {
  let suffix = "";
  for (let i = 0; i < FRIEND_ID_CODE_LENGTH; i += 1) {
    const index = randomInt(0, FRIEND_ID_ALPHABET.length);
    suffix += FRIEND_ID_ALPHABET[index] ?? "2";
  }
  return `${FRIEND_ID_PREFIX}${suffix}`;
}

export interface FriendPreview {
  id: string;
  name: string;
  friendCode: string;
  bio: string | null;
}

export type ExistingConnectionState =
  | "none"
  | "accepted"
  | "incoming_pending"
  | "outgoing_pending";

export type FriendLookupOutcome =
  | { kind: "incomplete"; message: string }
  | { kind: "own_id"; friendCode: string }
  | { kind: "no_match"; friendCode: string }
  | { kind: "already_friends"; person: FriendPreview }
  | { kind: "incoming_request"; person: FriendPreview }
  | { kind: "outgoing_request"; person: FriendPreview }
  | { kind: "match"; person: FriendPreview };

export function resolveFriendLookupOutcome(params: {
  viewerId: string;
  viewerFriendCode: string;
  rawInput: string;
  matchedPerson: FriendPreview | null;
  connection: ExistingConnectionState;
}): FriendLookupOutcome {
  const parsed = parseFriendId(params.rawInput);
  if (!parsed.ok) {
    return { kind: "incomplete", message: parsed.message };
  }

  if (parsed.value === normalizeFriendId(params.viewerFriendCode)) {
    return { kind: "own_id", friendCode: parsed.value };
  }

  if (!params.matchedPerson || params.matchedPerson.id === params.viewerId) {
    return { kind: "no_match", friendCode: parsed.value };
  }

  switch (params.connection) {
    case "accepted":
      return { kind: "already_friends", person: params.matchedPerson };
    case "incoming_pending":
      return { kind: "incoming_request", person: params.matchedPerson };
    case "outgoing_pending":
      return { kind: "outgoing_request", person: params.matchedPerson };
    case "none":
      return { kind: "match", person: params.matchedPerson };
  }
}
