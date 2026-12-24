import { Suspense } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { requireCurrentUser } from "@/lib/session";

interface ProfilePageProps {
  searchParams: Promise<{ saved?: string; edit?: string }>;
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
      imageUrl={currentUser.image}
      initialSavedBanner={params.saved === "1"}
      initialEditMode={params.edit === "1"}
    />
  );
}

export default function ProfilePage({ searchParams }: ProfilePageProps) {
  return (
    <Suspense fallback={null}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
