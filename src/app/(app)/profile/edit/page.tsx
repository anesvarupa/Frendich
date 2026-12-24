import { Suspense } from "react";
import { RevealItem } from "@/components/motion/reveal";
import { EditProfileForm } from "@/components/profile/edit-profile-form";
import { FriendIdCard } from "@/components/ui";
import { requireCurrentUser } from "@/lib/session";

async function EditProfileContent() {
  const currentUser = await requireCurrentUser();

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Edit profile
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07}>
          <EditProfileForm
            initialName={currentUser.name}
            initialBio={currentUser.bio ?? ""}
            avatarTone={currentUser.avatarTone}
            initialImageUrl={currentUser.image}
          />
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-3">
            <FriendIdCard friendCode={currentUser.friendCode} tone="soft" />
            <p className="text-[13px] leading-[19px] text-muted">
              Your sign-in email and friend ID stay the same when you edit your
              profile.
            </p>
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}

export default function EditProfilePage() {
  return (
    <Suspense fallback={null}>
      <EditProfileContent />
    </Suspense>
  );
}
