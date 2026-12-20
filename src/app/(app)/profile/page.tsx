import { Suspense } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { Avatar, Button, FriendIdCard, Surface } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";

async function ProfileContent() {
  const currentUser = await requireCurrentUser();

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Profile
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <Surface tone="surface" className="space-y-6 p-6 md:p-8">
          <div className="flex items-center gap-4">
            <Avatar
              name={currentUser.name}
              tone={currentUser.avatarTone}
              size="lg"
            />
            <div>
              <h2 className="font-display text-[22px] font-bold leading-7 text-ink">
                {currentUser.name}
              </h2>
              <p className="text-[14px] text-muted">{currentUser.email}</p>
            </div>
          </div>

          <p className="text-[15px] leading-[22px] text-muted">
            {currentUser.bio ??
              "Bio editing and Friend ID copy controls will be added in Milestone 6."}
          </p>

          <form action={signOutAction} className="pt-2">
            <Button type="submit" variant="danger">
              Sign out
            </Button>
          </form>
        </Surface>

        <FriendIdCard
          friendCode={currentUser.friendCode}
          tone="forest"
          className="self-start"
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-14 w-40 rounded-field bg-soft" />
          <div className="h-48 w-full rounded-surface bg-soft" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
