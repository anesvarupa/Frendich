"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { CopyFriendIdButton } from "@/components/friends/copy-friend-id-button";
import { RevealItem } from "@/components/motion/reveal";
import { Avatar, Banner, Button, FriendIdCard } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";

export interface ProfileViewProps {
  name: string;
  email: string;
  bio: string | null;
  friendCode: string;
  avatarTone: AvatarTone;
  imageUrl?: string | null;
  initialSavedBanner?: boolean;
}

export function ProfileView({
  name,
  email,
  bio,
  friendCode,
  avatarTone,
  imageUrl = null,
  initialSavedBanner = false,
}: ProfileViewProps) {
  const router = useRouter();
  const [showSavedBanner, setShowSavedBanner] = useState(initialSavedBanner);

  function handleDismissSaved() {
    setShowSavedBanner(false);
    router.replace("/profile");
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <RevealItem delay={0}>
        <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
          Profile
        </h1>
      </RevealItem>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <RevealItem delay={0.07} className="space-y-6">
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
                  <X aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                </button>
              }
            />
          ) : null}

          <div className="flex items-center gap-4 border-b border-line pb-6 md:gap-5">
            <Avatar
              name={name}
              tone={avatarTone}
              size="xl"
              imageUrl={imageUrl}
            />
            <div className="min-w-0 space-y-1">
              <h2 className="font-display text-[24px] font-bold leading-7 tracking-[-0.02em] text-ink break-words md:text-[28px] md:leading-8">
                {name}
              </h2>
              <p className="text-[13px] font-medium tracking-[0.02em] text-muted">
                {friendCode}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-1">
              <p className="text-[13px] font-semibold leading-5 text-ink">Bio</p>
              <p className="text-[15px] leading-[22px] text-ink whitespace-pre-wrap break-words">
                {bio && bio.trim().length > 0 ? (
                  bio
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
            <Link
              href="/profile/edit"
              className="group fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-[background-color,transform] duration-150 ease-out hover:bg-hover active:scale-[0.96]"
            >
              <span>Edit profile</span>
              <ArrowRight
                aria-hidden="true"
                className="fr-arrow-right h-4 w-4"
                strokeWidth={2}
              />
            </Link>

            <form action={signOutAction}>
              <Button type="submit" variant="danger">
                Sign out
              </Button>
            </form>
          </div>
        </RevealItem>

        <RevealItem delay={0.14}>
          <aside className="space-y-3">
            <FriendIdCard friendCode={friendCode} tone="forest" />
            <CopyFriendIdButton friendCode={friendCode} />
          </aside>
        </RevealItem>
      </div>
    </div>
  );
}
