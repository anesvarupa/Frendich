"use client";

import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  enterDemoModeAction,
  registerAction,
  type RegisterFormState,
} from "@/app/(auth)/actions";
import { RevealItem } from "@/components/motion/reveal";
import { Banner, Button, Input } from "@/components/ui";

const initialState: RegisterFormState = {
  status: "idle",
};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

  return (
    <div className="space-y-7">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Create an account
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
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            label="Display name"
            placeholder="Harun Bilić"
            defaultValue={state.values?.name ?? ""}
            error={state.fieldErrors?.name}
            disabled={isPending}
            required
          />

          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            label="Email address"
            placeholder="harun@example.com"
            defaultValue={state.values?.email ?? ""}
            error={state.fieldErrors?.email}
            disabled={isPending}
            required
          />

          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            label="Password"
            placeholder="••••••••••"
            hint="Use at least 8 characters."
            error={state.fieldErrors?.password}
            disabled={isPending}
            required
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              loading={isPending}
              loadingLabel="Creating account..."
              trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
              className="w-full"
            >
              Create account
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
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="fr-focus-paper inline-flex min-h-[44px] items-center rounded font-semibold text-accent hover:text-hover"
          >
            Sign in
          </Link>
        </p>
      </RevealItem>
    </div>
  );
}
