"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { user as userTable } from "@/db/schema";
import { profileUpdateSchema } from "@/domain/profile";
import { getCurrentUser } from "@/lib/session";

export interface EditProfileState {
  status: "idle" | "validation_error" | "save_error";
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

  revalidatePath("/", "layout");
  revalidatePath("/profile");
  revalidatePath("/today");
  revalidatePath("/friends");
  revalidatePath("/activity");
  revalidatePath("/answers");

  redirect("/profile?saved=1");
}
