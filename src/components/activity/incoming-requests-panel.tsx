"use client";

import { ArrowRight, Inbox, Users } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import {
  respondToFriendRequestAction,
  type ActivityActionState,
} from "@/app/(app)/activity/actions";
import { Avatar, Banner, Button } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import type { FriendPersonItem } from "@/lib/friends-data";

const initialState: ActivityActionState = {
  status: "idle",
};

export interface IncomingRequestsPanelProps {
  requests: readonly FriendPersonItem[];
}

export function IncomingRequestsPanel({
  requests,
}: IncomingRequestsPanelProps) {
  const [state, formAction, isPending] = useActionState(
    respondToFriendRequestAction,
    initialState
  );

  return (
    <div className="space-y-8">
      {state.status === "error" ? (
        <Banner
          tone="danger"
          title="Couldn't update request"
          description={state.message}
        />
      ) : null}

      {state.status === "declined" ? (
        <Banner
          tone="info"
          title="Request declined"
          description={`You won't share daily answers with ${getFirstName(state.personName)}.`}
        />
      ) : null}

      {state.status === "accepted" ? (
        <div className="space-y-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Users aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              You and {getFirstName(state.personName)} are now friends
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              Their daily answers are now visible to you, and they can read
              yours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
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

            <Link
              href="/answers"
              className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
            >
              Read today&apos;s answers
            </Link>
          </div>
        </div>
      ) : null}

      {requests.length > 0 ? (
        <section aria-labelledby="incoming-requests-heading" className="space-y-4">
          <div className="border-b border-line pb-3">
            <h2
              id="incoming-requests-heading"
              className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
            >
              Friend requests
            </h2>
          </div>

          <ul className="divide-y divide-line">
            {requests.map((person) => {
              const firstName = getFirstName(person.name);

              return (
                <li key={person.friendshipId} className="space-y-4 py-5 first:pt-2">
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      name={person.name}
                      tone={person.avatarTone}
                      imageUrl={person.image}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold leading-5 text-ink">
                        {person.name}
                      </p>
                      <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                        {person.friendCode}
                      </p>
                    </div>
                  </div>

                  <p className="text-[15px] leading-[22px] text-muted">
                    {firstName} wants to be friends. Accept to see each
                    other&apos;s daily answers.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <form action={formAction}>
                      <input
                        type="hidden"
                        name="friendshipId"
                        value={person.friendshipId}
                      />
                      <input type="hidden" name="decision" value="accept" />
                      <Button
                        type="submit"
                        variant="primary"
                        loading={isPending}
                        loadingLabel="Accepting..."
                        trailingIcon={
                          <ArrowRight className="h-4 w-4" strokeWidth={2} />
                        }
                      >
                        Accept request
                      </Button>
                    </form>

                    <form action={formAction}>
                      <input
                        type="hidden"
                        name="friendshipId"
                        value={person.friendshipId}
                      />
                      <input type="hidden" name="decision" value="decline" />
                      <Button
                        type="submit"
                        variant="secondary"
                        disabled={isPending}
                      >
                        Decline
                      </Button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : state.status !== "accepted" ? (
        <div className="space-y-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
            <Inbox aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
              No pending requests
            </h2>
            <p className="text-[15px] leading-[22px] text-muted">
              New friend requests will appear here.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/friends/find"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Find a friend</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
