"use client";

import { ArrowRight, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { RevealItem } from "@/components/motion/reveal";
import { EditProfileForm } from "@/components/profile/edit-profile-form";
import { Avatar, Banner, Button, FriendIdCard } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export interface ProfileViewProps {
  name: string;
  email: string;
  bio: string | null;
  friendCode: string;
  avatarTone: AvatarTone;
  imageUrl?: string | null;
  initialSavedBanner?: boolean;
  initialEditMode?: boolean;
}

export function ProfileView({
  name,
  email,
  bio,
  friendCode,
  avatarTone,
  imageUrl = null,
  initialSavedBanner = false,
  initialEditMode = false,
}: ProfileViewProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [displayName, setDisplayName] = useState(name);
  const [displayBio, setDisplayBio] = useState(bio ?? "");
  const [displayImageUrl, setDisplayImageUrl] = useState<string | null>(
    imageUrl
  );
  const [showSavedBanner, setShowSavedBanner] = useState(initialSavedBanner);

  function handleEnterEdit() {
    setShowSavedBanner(false);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    if (initialEditMode) {
      router.replace("/profile", { scroll: false });
    }
  }

  function handleSavedEdit(next: { name: string; bio: string }) {
    setDisplayName(next.name);
    setDisplayBio(next.bio);
    setIsEditing(false);
    setShowSavedBanner(true);
    if (initialEditMode) {
      router.replace("/profile", { scroll: false });
    }
    router.refresh();
  }

  function handleDismissSaved() {
    setShowSavedBanner(false);
    if (initialSavedBanner) {
      router.replace("/profile", { scroll: false });
    }
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <m.h1
              key={isEditing ? "edit-heading" : "view-heading"}
              initial={{ opacity: 0, y: isEditing ? 16 : -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: isEditing ? -16 : 16 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]"
            >
              {isEditing ? "Edit profile" : "Profile"}
            </m.h1>
          </AnimatePresence>
        </div>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07}>
          <AnimatePresence mode="wait" initial={false}>
            {isEditing ? (
              <m.div
                key="edit-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <EditProfileForm
                  initialName={displayName}
                  initialBio={displayBio}
                  avatarTone={avatarTone}
                  initialImageUrl={displayImageUrl}
                  onImageChange={setDisplayImageUrl}
                  onCancel={handleCancelEdit}
                  onSaved={handleSavedEdit}
                />
              </m.div>
            ) : (
              <m.div
                key="view-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="space-y-6"
              >
                {showSavedBanner ? (
                  <Banner
                    tone="success"
                    title="Profile updated"
                    description="Your changes are saved."
                    action={
                      <button
                        type="button"
                        onClick={handleDismissSaved}
                        aria-label="Dismiss notice"
                        className="fr-focus-paper inline-flex h-8 w-8 items-center justify-center rounded-pill text-muted transition-colors duration-150 hover:bg-paper/60 hover:text-ink cursor-pointer"
                      >
                        <X
                          aria-hidden="true"
                          className="h-4 w-4"
                          strokeWidth={2}
                        />
                      </button>
                    }
                  />
                ) : null}

                <div className="flex items-center gap-4 border-b border-line pb-6 md:gap-5">
                  <Avatar
                    name={displayName}
                    tone={avatarTone}
                    size="xl"
                    imageUrl={displayImageUrl}
                  />
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-display text-[24px] font-bold leading-7 tracking-[-0.02em] text-ink break-words md:text-[28px] md:leading-8">
                      {displayName}
                    </h2>
                    <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                      {friendCode}
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[13px] font-semibold leading-5 text-ink">
                      Bio
                    </p>
                    <p className="text-[15px] leading-[22px] text-ink whitespace-pre-wrap break-words">
                      {displayBio.trim().length > 0 ? (
                        displayBio
                      ) : (
                        <span className="text-muted">No bio added yet.</span>
                      )}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[13px] font-semibold leading-5 text-ink">
                      Sign-in email
                    </p>
                    <p className="text-[15px] leading-[22px] text-muted break-all">
                      {email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleEnterEdit}
                    trailingIcon={
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    }
                  >
                    Edit profile
                  </Button>

                  <form action={signOutAction}>
                    <Button type="submit" variant="danger">
                      Sign out
                    </Button>
                  </form>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-3">
            <FriendIdCard friendCode={friendCode} tone="forest" />
            <div className="space-y-0.5">
              <CopyFriendIdButton friendCode={friendCode} />
              <div className="min-h-[20px]">
                <AnimatePresence initial={false}>
                  {isEditing ? (
                    <m.p
                      key="edit-id-note"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className="text-[13px] leading-[19px] text-muted"
                    >
                      Your sign-in email and friend ID stay the same.
                    </m.p>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}
