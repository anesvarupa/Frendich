import { Suspense } from "react";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { FindFriendFlow } from "@/components/friends/find-friend-flow";
import { FriendIdCard } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";

async function FindFriendContent() {
  const currentUser = await requireCurrentUser();

  return (
    <div className="space-y-8 md:space-y-10">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Find a friend
      </h1>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <FindFriendFlow />

        <aside className="space-y-3">
          <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />
          <CopyFriendIdButton friendCode={currentUser.friendCode} />
        </aside>
      </div>
    </div>
  );
}

export default function FindFriendPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 animate-pulse">
          <div className="h-14 w-60 rounded-field bg-soft" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-56 rounded-surface bg-soft" />
            <div className="h-44 rounded-surface bg-soft" />
          </div>
        </div>
      }
    >
      <FindFriendContent />
    </Suspense>
  );
}
