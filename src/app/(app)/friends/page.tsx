import { ArrowRight, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { RevealItem } from "@/components/motion/reveal";
import { Avatar, FriendIdCard } from "@/components/ui";
import { getFirstName } from "@/domain/auth";
import { getFriendsPageData } from "@/lib/friends-data";
import { requireCurrentUser } from "@/lib/session";

async function FriendsContent() {
  const currentUser = await requireCurrentUser();
  const { acceptedFriends, outgoingRequests } = await getFriendsPageData(
    currentUser.id
  );

  const isEmpty = acceptedFriends.length === 0 && outgoingRequests.length === 0;
  const friendCountLabel =
    acceptedFriends.length === 1
      ? "1 friend"
      : `${acceptedFriends.length} friends`;

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
            Friends
          </h1>

          {!isEmpty ? (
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
          ) : null}
        </header>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07}>
          {isEmpty ? (
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-field bg-soft text-accent">
                <Users aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink">
                  No friends yet
                </h2>
                <p className="text-[15px] leading-[22px] text-muted">
                  Ask a friend for their exact Frendich ID to send your first
                  request.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/friends/find"
                  className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
                >
                  <span>Find your first friend</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="fr-arrow-right h-4 w-4"
                    strokeWidth={2}
                  />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {acceptedFriends.length > 0 ? (
                <section aria-labelledby="circle-list-heading" className="space-y-4">
                  <div className="border-b border-line pb-3">
                    <h2
                      id="circle-list-heading"
                      className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                    >
                      {friendCountLabel}
                    </h2>
                  </div>

                  <ul className="divide-y divide-line">
                    {acceptedFriends.map((friend) => (
                      <li
                        key={friend.id}
                        className="flex items-center gap-3.5 py-4 first:pt-2"
                      >
                        <Avatar
                          name={friend.name}
                          tone={friend.avatarTone}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold leading-5 text-ink">
                            {friend.name}
                          </p>
                          <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                            {friend.friendCode}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {outgoingRequests.length > 0 ? (
                <section
                  aria-labelledby="outgoing-list-heading"
                  className="space-y-4"
                >
                  <div className="border-b border-line pb-3">
                    <h2
                      id="outgoing-list-heading"
                      className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink"
                    >
                      Sent requests
                    </h2>
                  </div>

                  <ul className="divide-y divide-line">
                    {outgoingRequests.map((person) => (
                      <li
                        key={person.id}
                        className="flex items-start gap-3.5 py-4 first:pt-2"
                      >
                        <Avatar
                          name={person.name}
                          tone={person.avatarTone}
                          size="md"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-[15px] font-semibold leading-5 text-ink">
                            {person.name}
                          </p>
                          <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                            {person.friendCode}
                          </p>
                          <p className="text-[13px] text-muted">
                            Waiting for {getFirstName(person.name)} to accept
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {acceptedFriends.length > 0 ? (
                <div>
                  <Link
                    href="/answers"
                    className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
                  >
                    Read today&apos;s answers
                  </Link>
                </div>
              ) : null}
            </div>
          )}
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-3">
            <FriendIdCard friendCode={currentUser.friendCode} tone="forest" />
            <CopyFriendIdButton friendCode={currentUser.friendCode} />
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function FriendsPage() {
  return (
    <Suspense
      fallback={
        <div className="fr-delayed-skeleton space-y-8">
          <div className="h-14 w-44 rounded-field bg-soft/75" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-44 rounded-surface bg-soft/60" />
            <div className="h-44 rounded-surface bg-soft/60" />
          </div>
        </div>
      }
    >
      <FriendsContent />
    </Suspense>
  );
}
