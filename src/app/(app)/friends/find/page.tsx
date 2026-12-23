import { Suspense } from "react";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { FindFriendFlow } from "@/components/friends/find-friend-flow";
import { RevealItem } from "@/components/motion/reveal";
import { FriendIdCard } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";

async function FindFriendContent() {
  const currentUser = await requireCurrentUser();

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Find a friend
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07}>
          <FindFriendFlow />
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-3">
            <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />
            <CopyFriendIdButton friendCode={currentUser.friendCode} />
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function FindFriendPage() {
  return (
    <Suspense fallback={null}>
      <FindFriendContent />
    </Suspense>
  );
}
