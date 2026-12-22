import { Suspense } from "react";
import { EditProfileForm } from "@/components/profile/edit-profile-form";
import { FriendIdCard } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";

async function EditProfileContent() {
  const currentUser = await requireCurrentUser();

  return (
    <div className="space-y-8 md:space-y-10">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Edit profile
      </h1>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <EditProfileForm
          initialName={currentUser.name}
          initialBio={currentUser.bio ?? ""}
        />

        <aside className="space-y-3">
          <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />
          <p className="text-[13px] leading-[19px] text-muted">
            Your sign-in email and friend ID stay the same when you edit your
            profile.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default function EditProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 animate-pulse">
          <div className="h-14 w-52 rounded-field bg-soft" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-64 rounded-surface bg-soft" />
            <div className="h-44 rounded-surface bg-soft" />
          </div>
        </div>
      }
    >
      <EditProfileContent />
    </Suspense>
  );
}
