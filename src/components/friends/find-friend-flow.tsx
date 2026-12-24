"use client";

import { ArrowLeft, ArrowRight, Check, Inbox, Users } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  findFriendAction,
  type FindFriendState,
} from "@/app/(app)/friends/actions";
import { Avatar, Banner, Button, Input } from "@/components/ui";
import { getFirstName } from "@/domain/auth";

const initialState: FindFriendState = {
  kind: "idle",
  input: "",
};

function renderExhaustiveGuard(value: never): never {
  throw new Error(`Unhandled FindFriendState: ${JSON.stringify(value)}`);
}

export function FindFriendFlow() {
  const [state, formAction, isPending] = useActionState(
    findFriendAction,
    initialState
  );

  switch (state.kind) {
    case "idle":
    case "incomplete":
    case "no_match":
    case "own_id":
    case "error": {
      const hasFieldError =
        state.kind === "incomplete" ||
        state.kind === "no_match" ||
        state.kind === "own_id";

      return (
        <div className="space-y-6">
          <p className="text-[17px] leading-[26px] text-ink">
            Enter the exact ID your friend shared.
          </p>

          {state.kind === "error" ? (
            <Banner
              tone="danger"
              title="Something went wrong"
              description={state.message}
            />
          ) : null}

          <form action={formAction} noValidate className="space-y-6">
            <input type="hidden" name="intent" value="lookup" />

            <Input
              id="find-friend-id"
              name="friendId"
              type="text"
              autoComplete="off"
              spellCheck={false}
              label="Friend ID"
              placeholder="FR-8P4D6R"
              defaultValue={state.input}
              hint="Names and partial IDs can't be used here."
              error={hasFieldError ? state.message : undefined}
              disabled={isPending}
              className="uppercase tracking-[0.03em]"
            />

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                loading={isPending}
                loadingLabel="Searching..."
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
              >
                {hasFieldError ? "Try another ID" : "Find friend"}
              </Button>

              <Link
                href="/friends"
                className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
              >
                Back to friends
              </Link>
            </div>
          </form>
        </div>
      );
    }

    case "match": {
      const firstName = getFirstName(state.person.name);

      return (
        <div className="space-y-6">
          <div className="border-b border-line pb-3">
            <h2 className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink">
              Exact match
            </h2>
          </div>

          <div className="flex items-center gap-3.5">
            <Avatar
              name={state.person.name}
              tone={state.person.avatarTone}
              imageUrl={state.person.image}
              size="md"
            />
            <div>
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {state.person.name}
              </p>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {state.person.friendCode}
              </p>
            </div>
          </div>

          <p className="text-[15px] leading-[22px] text-muted">
            You&apos;ll become friends when {firstName} accepts your request.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <form action={formAction}>
              <input type="hidden" name="intent" value="send_request" />
              <input
                type="hidden"
                name="targetUserId"
                value={state.person.id}
              />
              <Button
                type="submit"
                variant="primary"
                loading={isPending}
                loadingLabel="Sending..."
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
              >
                Send friend request
              </Button>
            </form>

            <form action={formAction}>
              <input type="hidden" name="intent" value="reset" />
              <Button type="submit" variant="secondary" disabled={isPending}>
                Search again
              </Button>
            </form>
          </div>
        </div>
      );
    }

    case "request_sent": {
      const firstName = getFirstName(state.person.name);

      return (
        <div className="space-y-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.2} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              Request sent
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              {firstName} will see your request in Activity.
            </p>
          </div>

          <div className="flex items-start gap-3.5">
            <Avatar
              name={state.person.name}
              tone={state.person.avatarTone}
              imageUrl={state.person.image}
              size="md"
            />
            <div className="space-y-0.5">
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {state.person.name}
              </p>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {state.person.friendCode}
              </p>
              <p className="text-[13px] text-muted">Request pending</p>
            </div>
          </div>

          <div>
            <Link
              href="/friends"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Back to friends</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      );
    }

    case "already_friends": {
      const firstName = getFirstName(state.person.name);

      return (
        <div className="space-y-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Users aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              You&apos;re already friends
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              {firstName} is already in your circle.
            </p>
          </div>

          <div className="flex items-center gap-3.5">
            <Avatar
              name={state.person.name}
              tone={state.person.avatarTone}
              imageUrl={state.person.image}
              size="md"
            />
            <div>
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {state.person.name}
              </p>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {state.person.friendCode}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3">
            <Link
              href="/friends"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>View friends</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>

            <form action={formAction}>
              <input type="hidden" name="intent" value="reset" />
              <button
                type="submit"
                className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96] cursor-pointer"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="fr-arrow-left h-4 w-4"
                  strokeWidth={2}
                />
                <span>Search again</span>
              </button>
            </form>
          </div>
        </div>
      );
    }

    case "incoming_request": {
      const firstName = getFirstName(state.person.name);

      return (
        <div className="space-y-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Inbox aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              {firstName} has already invited you
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              Open Activity to accept or decline their request.
            </p>
          </div>

          <div className="flex items-center gap-3.5">
            <Avatar
              name={state.person.name}
              tone={state.person.avatarTone}
              imageUrl={state.person.image}
              size="md"
            />
            <div>
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {state.person.name}
              </p>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {state.person.friendCode}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3">
            <Link
              href="/activity"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Review request</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>

            <form action={formAction}>
              <input type="hidden" name="intent" value="reset" />
              <button
                type="submit"
                className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96] cursor-pointer"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="fr-arrow-left h-4 w-4"
                  strokeWidth={2}
                />
                <span>Search again</span>
              </button>
            </form>
          </div>
        </div>
      );
    }

    case "outgoing_request": {
      const firstName = getFirstName(state.person.name);

      return (
        <div className="space-y-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.2} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              Request already sent
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              Waiting for {firstName} to accept your request in Activity.
            </p>
          </div>

          <div className="flex items-center gap-3.5">
            <Avatar
              name={state.person.name}
              tone={state.person.avatarTone}
              imageUrl={state.person.image}
              size="md"
            />
            <div>
              <p className="text-[15px] font-semibold leading-5 text-ink">
                {state.person.name}
              </p>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {state.person.friendCode}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3">
            <Link
              href="/friends"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>View friends</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>

            <form action={formAction}>
              <input type="hidden" name="intent" value="reset" />
              <button
                type="submit"
                className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96] cursor-pointer"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="fr-arrow-left h-4 w-4"
                  strokeWidth={2}
                />
                <span>Search again</span>
              </button>
            </form>
          </div>
        </div>
      );
    }

    default:
      return renderExhaustiveGuard(state);
  }
}
