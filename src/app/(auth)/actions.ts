"use server";

import { APIError } from "better-auth/api";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { registerSchema, signInSchema } from "@/domain/auth";
import { getAuth } from "@/lib/auth";
import { DEMO_COOKIE_NAME } from "@/lib/demo-mode";

export interface SignInFormState {
  status: "idle" | "error";
  bannerTitle?: string;
  bannerDescription?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
  values?: {
    email: string;
  };
}

export interface RegisterFormState {
  status: "idle" | "error";
  bannerTitle?: string;
  bannerDescription?: string;
  fieldErrors?: {
    name?: string;
    email?: string;
    password?: string;
  };
  values?: {
    name: string;
    email: string;
  };
}

async function clearDemoCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE_NAME);
}

export async function signInAction(
  _previousState: SignInFormState,
  formData: FormData
): Promise<SignInFormState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");

  const parsed = signInSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      fieldErrors: {
        email: errors.email?.[0],
        password: errors.password?.[0],
      },
      values: { email: rawEmail },
    };
  }

  try {
    await getAuth().api.signInEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch {
    return {
      status: "error",
      bannerTitle: "Couldn't sign you in",
      bannerDescription: "Check your email and password and try again.",
      values: { email: parsed.data.email },
    };
  }

  await clearDemoCookie();
  redirect("/today");
}

export async function registerAction(
  _previousState: RegisterFormState,
  formData: FormData
): Promise<RegisterFormState> {
  const rawName = String(formData.get("name") ?? "");
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");

  const parsed = registerSchema.safeParse({
    name: rawName,
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      fieldErrors: {
        name: errors.name?.[0],
        email: errors.email?.[0],
        password: errors.password?.[0],
      },
      values: { name: rawName, email: rawEmail },
    };
  }

  try {
    await getAuth().api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (error: unknown) {
    const isDuplicate =
      error instanceof APIError &&
      (error.status === "UNPROCESSABLE_ENTITY" ||
        error.statusCode === 422 ||
        /already exists/i.test(error.message));

    return {
      status: "error",
      bannerTitle: "Couldn't create your account",
      bannerDescription: isDuplicate
        ? "An account with this email already exists. Try signing in instead."
        : "Something went wrong while creating your account. Please try again.",
      values: { name: parsed.data.name, email: parsed.data.email },
    };
  }

  await clearDemoCookie();
  redirect("/welcome");
}

export async function enterDemoModeAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(DEMO_COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  redirect("/today");
}

export async function exitDemoModeAction(): Promise<void> {
  await clearDemoCookie();
  redirect("/sign-in");
}

export async function exitDemoToRegisterAction(): Promise<void> {
  await clearDemoCookie();
  redirect("/register");
}

export async function signOutAction(): Promise<void> {
  const cookieStore = await cookies();
  if (cookieStore.get(DEMO_COOKIE_NAME)?.value === "1") {
    cookieStore.delete(DEMO_COOKIE_NAME);
    redirect("/sign-in");
  }

  await getAuth().api.signOut({
    headers: await headers(),
  });
  redirect("/sign-in");
}
