"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { user as userTable, userAvatars } from "@/db/schema";
import {
  buildAvatarPublicUrl,
  validateAvatarDataUrl,
} from "@/domain/avatar";
import { profileUpdateSchema } from "@/domain/profile";
import { getCurrentUser } from "@/lib/session";

export interface EditProfileState {
  status: "idle" | "validation_error" | "save_error" | "saved";
  savedAt?: number;
  bannerTitle?: string;
  bannerDescription?: string;
  fieldErrors?: {
    name?: string;
    bio?: string;
  };
  values: {
    name: string;
    bio: string;
  };
}

export type AvatarActionResult =
  | { ok: true; imageUrl: string | null }
  | { ok: false; error: string };

function revalidateAllProfileSurfaces() {
  revalidatePath("/", "layout");
  revalidatePath("/profile");
  revalidatePath("/profile/edit");
  revalidatePath("/today");
  revalidatePath("/friends");
  revalidatePath("/activity");
  revalidatePath("/answers");
}

export async function updateProfileAction(
  _previousState: EditProfileState,
  formData: FormData
): Promise<EditProfileState> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  const rawName = String(formData.get("name") ?? "");
  const rawBio = String(formData.get("bio") ?? "");

  if (currentUser.isDemo) {
    return {
      status: "save_error",
      bannerTitle: "Demo mode is read-only",
      bannerDescription:
        "Create a free account to edit your profile and save changes.",
      values: {
        name: rawName,
        bio: rawBio,
      },
    };
  }

  const parsed = profileUpdateSchema.safeParse({
    name: rawName,
    bio: rawBio,
  });

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      status: "validation_error",
      fieldErrors: {
        name: errors.name?.[0],
        bio: errors.bio?.[0],
      },
      values: {
        name: rawName,
        bio: rawBio,
      },
    };
  }

  try {
    await getDb()
      .update(userTable)
      .set({
        name: parsed.data.name,
        bio: parsed.data.bio,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, currentUser.id));
  } catch {
    return {
      status: "save_error",
      bannerTitle: "Couldn't save your changes",
      bannerDescription: "Your edits are still here. Try again.",
      values: {
        name: rawName,
        bio: rawBio,
      },
    };
  }

  revalidateAllProfileSurfaces();

  return {
    status: "saved",
    savedAt: Date.now(),
    values: {
      name: parsed.data.name,
      bio: parsed.data.bio ?? "",
    },
  };
}

export async function uploadAvatarAction(
  dataUrl: string
): Promise<AvatarActionResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  if (currentUser.isDemo) {
    return {
      ok: false,
      error: "Demo mode is read-only. Create an account to save a profile photo.",
    };
  }

  const validation = validateAvatarDataUrl(dataUrl);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const now = new Date();
  const publicUrl = buildAvatarPublicUrl(currentUser.id, now.getTime());

  try {
    const db = getDb();
    await db
      .insert(userAvatars)
      .values({
        userId: currentUser.id,
        mimeType: validation.mimeType,
        dataBase64: validation.dataBase64,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userAvatars.userId,
        set: {
          mimeType: validation.mimeType,
          dataBase64: validation.dataBase64,
          updatedAt: now,
        },
      });

    await db
      .update(userTable)
      .set({
        image: publicUrl,
        updatedAt: now,
      })
      .where(eq(userTable.id, currentUser.id));
  } catch {
    return {
      ok: false,
      error: "Couldn't save your profile photo right now. Please try again.",
    };
  }

  revalidateAllProfileSurfaces();
  return { ok: true, imageUrl: publicUrl };
}

export async function removeAvatarAction(): Promise<AvatarActionResult> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/session-expired");
  }

  if (currentUser.isDemo) {
    return {
      ok: false,
      error: "Demo mode is read-only. Create an account to manage your photo.",
    };
  }

  try {
    const db = getDb();
    await db
      .delete(userAvatars)
      .where(eq(userAvatars.userId, currentUser.id));

    await db
      .update(userTable)
      .set({
        image: null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, currentUser.id));
  } catch {
    return {
      ok: false,
      error: "Couldn't remove your profile photo right now. Please try again.",
    };
  }

  revalidateAllProfileSurfaces();
  return { ok: true, imageUrl: null };
}
