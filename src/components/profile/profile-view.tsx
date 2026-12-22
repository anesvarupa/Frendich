"use client";

import { ArrowRight, Copy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { Avatar, Banner, Button, FriendIdCard } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";
import { copyTextToClipboard } from "@/lib/clipboard";

export interface ProfileViewProps {
  name: string;
  email: string;
  bio: string | null;
  friendCode: string;
  avatarTone: AvatarTone;
  initialSavedBanner?: boolean;
}

type ProfileNotice = "none" | "saved" | "copied" | "manual";

export function ProfileView({
  name,
  email,
  bio,
  friendCode,
  avatarTone,
  initialSavedBanner = false,
}: ProfileViewProps) {
  const router = useRouter();
  const [notice, setNotice] = useState<ProfileNotice>(
    initialSavedBanner ? "saved" : "none"
  );

  async function handleCopyId() {
    const result = await copyTextToClipboard(friendCode);
    setNotice(result);
  }

  function handleDismissNotice() {
    setNotice("none");
    if (initialSavedBanner) {
      router.replace("/profile");
    }
  }

  const hasNotice = notice !== "none";

  return (
    <div className="space-y-8 md:space-y-10">
      <h1 className="font-serif text-[46px] leading-[1.08] tracking-[-0.02em] text-ink md:text-[60px] md:leading-[65px]">
        Profile
      </h1>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,410px)] lg:gap-12">
        <div className="space-y-6">
          {notice === "saved" ? (
            <Banner
              tone="success"
              title="Profile updated"
              description="Your changes are saved."
            />
          ) : notice === "copied" ? (
            <Banner
              tone="success"
              title="ID copied"
              description="Paste it into a message to your friend."
            />
          ) : notice === "manual" ? (
            <Banner
              tone="info"
              title="Copy your ID manually"
              description="Select the ID, then use your device's Copy command."
            />
          ) : null}

          <div className="flex items-center gap-3.5 border-b border-line pb-5">
            <Avatar name={name} tone={avatarTone} size="md" />
            <h2 className="font-display text-[22px] font-bold leading-7 tracking-[-0.02em] text-ink break-words">
              {name}
            </h2>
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
            {hasNotice ? (
              <Button
                type="button"
                variant="secondary"
                onClick={handleDismissNotice}
              >
                Back to profile
              </Button>
            ) : (
              <Link
                href="/profile/edit"
                className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill bg-accent px-6 text-[15px] font-semibold leading-5 text-on-dark transition-colors hover:bg-hover"
              >
                <span>Edit profile</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              </Link>
            )}

            <form action={signOutAction}>
              <Button type="submit" variant="danger">
                Sign out
              </Button>
            </form>
          </div>
        </div>

        <aside className="space-y-3">
          <FriendIdCard friendCode={friendCode} tone="forest" />

          {notice !== "manual" ? (
            <button
              type="button"
              onClick={handleCopyId}
              className="fr-focus-paper inline-flex min-h-[44px] items-center gap-2 rounded-field text-[15px] font-semibold text-accent transition-colors hover:text-hover cursor-pointer"
            >
              <span>Copy my ID</span>
              <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
