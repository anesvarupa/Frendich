import { Suspense } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { requireCurrentUser } from "@/lib/session";

interface ProfilePageProps {
  searchParams: Promise<{ saved?: string }>;
}

async function ProfileContent({ searchParams }: ProfilePageProps) {
  const [currentUser, params] = await Promise.all([
    requireCurrentUser(),
    searchParams,
  ]);

  return (
    <ProfileView
      name={currentUser.name}
      email={currentUser.email}
      bio={currentUser.bio}
      friendCode={currentUser.friendCode}
      avatarTone={currentUser.avatarTone}
      initialSavedBanner={params.saved === "1"}
    />
  );
}

export default function ProfilePage({ searchParams }: ProfilePageProps) {
  return (
    <Suspense
      fallback={
        <div className="fr-delayed-skeleton space-y-8">
          <div className="h-14 w-40 rounded-field bg-soft/75" />
          <div className="grid gap-10 lg:grid-cols-[1.35fr_410px]">
            <div className="h-52 rounded-surface bg-soft/60" />
            <div className="h-44 rounded-surface bg-soft/60" />
          </div>
        </div>
      }
    >
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
