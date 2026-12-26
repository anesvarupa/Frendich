"use client";

import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  enterDemoModeAction,
  signInAction,
  type SignInFormState,
} from "@/app/(auth)/actions";
import { RevealItem } from "@/components/motion/reveal";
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
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Welcome back.
        </h1>
      </RevealItem>

      <RevealItem delay={0.07} className="space-y-7">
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

        <div className="space-y-4">
          <div className="relative flex items-center py-1">
            <div className="flex-1 border-t border-line" />
            <span className="px-3 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
              or
            </span>
            <div className="flex-1 border-t border-line" />
          </div>

          <form action={enterDemoModeAction}>
            <Button
              type="submit"
              variant="secondary"
              leadingIcon={<Eye className="h-4 w-4" strokeWidth={1.9} />}
              className="w-full"
            >
              Explore live demo
            </Button>
          </form>
        </div>

        <p className="text-[14px] text-muted">
          New to Frendich?{" "}
          <Link
            href="/register"
            className="fr-focus-paper inline-flex min-h-[44px] items-center rounded font-semibold text-accent hover:text-hover"
          >
            Create an account
          </Link>
        </p>
      </RevealItem>
    </div>
  );
}
