"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  signInAction,
  type SignInFormState,
} from "@/app/(auth)/actions";
import { Banner, Button, Input } from "@/components/ui";

const initialState: SignInFormState = {
  status: "idle",
};

export function SignInForm() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  const hasAuthFailure = Boolean(state.bannerTitle);

  return (
    <div className="space-y-7">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Welcome back.
      </h1>

      {state.bannerTitle ? (
        <Banner
          tone="danger"
          title={state.bannerTitle}
          description={state.bannerDescription}
        />
      ) : null}

      <form action={formAction} noValidate className="space-y-5">
        <Input
          id="sign-in-email"
          name="email"
          type="email"
          autoComplete="email"
          label="Email address"
          placeholder="anes@example.com"
          defaultValue={state.values?.email ?? ""}
          error={state.fieldErrors?.email}
          disabled={isPending}
          required
        />

        <Input
          id="sign-in-password"
          name="password"
          type="password"
          autoComplete="current-password"
          label="Password"
          placeholder="••••••••••"
          error={state.fieldErrors?.password}
          disabled={isPending}
          required
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            loading={isPending}
            loadingLabel="Signing in..."
            trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
            className="w-full"
          >
            {hasAuthFailure ? "Try again" : "Sign in"}
          </Button>
        </div>
      </form>

      <p className="text-[14px] text-muted">
        New to Frendich?{" "}
        <Link
          href="/register"
          className="fr-focus-paper inline-flex min-h-[44px] items-center rounded font-semibold text-accent hover:text-hover"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
