import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { IncomingRequestsPanel } from "@/components/activity/incoming-requests-panel";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { RevealItem } from "@/components/motion/reveal";
import { Avatar, FriendIdCard } from "@/components/ui";
import { getFriendsPageData } from "@/lib/friends-data";
import { requireCurrentUser } from "@/lib/session";

async function ActivityContent() {
  const currentUser = await requireCurrentUser();
  const { acceptedFriends, incomingRequests } = await getFriendsPageData(
    currentUser.id
  );

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Activity
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07}>
          <IncomingRequestsPanel requests={incomingRequests} />
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-4">
            {acceptedFriends.length > 0 ? (
              <>
                <div className="border-b border-line pb-3">
                  <h2 className="font-display text-[19px] font-bold leading-[26px] tracking-[-0.02em] text-ink">
                    Your circle
                  </h2>
                </div>

                <ul className="divide-y divide-line">
                  {acceptedFriends.map((friend) => (
                    <li
                      key={friend.id}
                      className="flex items-center gap-3.5 py-3.5 first:pt-1"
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

                <Link
                  href="/friends"
                  className="group fr-focus-paper inline-flex min-h-[44px] items-center gap-1.5 rounded-field text-[15px] font-semibold text-accent transition-[color,transform] duration-150 ease-out hover:text-hover active:scale-[0.96]"
                >
                  <span>View friends</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="fr-arrow-up-right h-4 w-4"
                    strokeWidth={2}
                  />
                </Link>
              </>
            ) : (
              <div className="space-y-3">
                <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />
                <CopyFriendIdButton friendCode={currentUser.friendCode} />
              </div>
            )}
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Suspense
      fallback={
        <div className="fr-delayed-skeleton space-y-8">
          <div className="h-14 w-44 rounded-field bg-soft/75" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-48 rounded-surface bg-soft/60" />
            <div className="h-44 rounded-surface bg-soft/60" />
          </div>
        </div>
      }
    >
      <ActivityContent />
    </Suspense>
  );
}
