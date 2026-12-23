import { z } from "zod";
import { generateFriendId } from "@/domain/friend-id";

export const AVATAR_TONES = ["sage", "clay", "blush", "soft"] as const;
export type AvatarToneValue = (typeof AVATAR_TONES)[number];

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a complete email address."),
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your display name.")
    .max(80, "Use 80 characters or fewer for your display name."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a complete email address."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(128, "Use 128 characters or fewer for your password."),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || fullName.trim() || "friend";
}

export function pickAvatarTone(seed: string): AvatarToneValue {
  let hash = 0;
  for (const ch of seed) {
    hash = (hash * 31 + ch.charCodeAt(0)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length] ?? "sage";
}

export async function allocateUniqueFriendCode(
  codeExists: (candidate: string) => Promise<boolean>,
  generator: () => string = generateFriendId,
  maxAttempts = 10
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = generator();
    const taken = await codeExists(candidate);
    if (!taken) {
      return candidate;
    }
  }
  throw new Error("Could not allocate a unique permanent Friend ID.");
}
