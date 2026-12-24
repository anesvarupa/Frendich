"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import {
  updateProfileAction,
  type EditProfileState,
} from "@/app/(app)/profile/actions";
import { AvatarUploader } from "@/components/profile/avatar-uploader";
import { Banner, Button, Input } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";
import { countUnicodeCodePoints } from "@/domain/answer";
import { PROFILE_BIO_MAX_LENGTH } from "@/domain/profile";
import { cn } from "@/lib/cn";

export interface EditProfileFormProps {
  initialName: string;
  initialBio: string;
  avatarTone: AvatarTone;
  initialImageUrl: string | null;
  onImageChange?: (nextUrl: string | null) => void;
  onCancel?: () => void;
  onSaved?: (next: { name: string; bio: string }) => void;
}

export function EditProfileForm({
  initialName,
  initialBio,
  avatarTone,
  initialImageUrl,
  onImageChange,
  onCancel,
  onSaved,
}: EditProfileFormProps) {
  const initialState: EditProfileState = {
    status: "idle",
    values: {
      name: initialName,
      bio: initialBio,
    },
  };

  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [offlineError, setOfflineError] = useState(false);
  const lastHandledSaveRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (
      state.status === "saved" &&
      state.savedAt &&
      state.savedAt !== lastHandledSaveRef.current
    ) {
      lastHandledSaveRef.current = state.savedAt;
      onSaved?.({
        name: state.values.name,
        bio: state.values.bio,
      });
    }
  }, [onSaved, state.savedAt, state.status, state.values.bio, state.values.name]);

  const bioLength = countUnicodeCodePoints(bio.trim());
  const isBioOver = bioLength > PROFILE_BIO_MAX_LENGTH;
  const bioError =
    state.fieldErrors?.bio ??
    (isBioOver
      ? `Use ${PROFILE_BIO_MAX_LENGTH} characters or fewer for your bio.`
      : undefined);

  const showSaveError = state.status === "save_error" || offlineError;

  function handleSubmitGuard(event: FormEvent<HTMLFormElement>) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      event.preventDefault();
      setOfflineError(true);
      return;
    }
    if (offlineError) {
      setOfflineError(false);
    }
  }

  const bioFeedbackId = "edit-profile-bio-feedback";

  return (
    <div className="space-y-6">
      {showSaveError ? (
        <Banner
          tone="danger"
          title={state.bannerTitle ?? "Couldn't save your changes"}
          description={
            state.bannerDescription ?? "Your edits are still here. Try again."
          }
        />
      ) : null}

      <AvatarUploader
        name={name || initialName}
        tone={avatarTone}
        initialImageUrl={initialImageUrl}
        onImageChange={onImageChange}
      />

      <form
        action={formAction}
        onSubmit={handleSubmitGuard}
        noValidate
        className="space-y-5"
      >
        <Input
          id="edit-profile-name"
          name="name"
          type="text"
          autoComplete="name"
          label="Display name"
          placeholder="Harun Bilić"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (offlineError) setOfflineError(false);
          }}
          error={state.fieldErrors?.name}
          disabled={isPending}
          required
        />

        <div className="space-y-2">
          <label
            htmlFor="edit-profile-bio"
            className="block text-[15px] font-semibold leading-5 text-ink"
          >
            Bio (optional)
          </label>

          <textarea
            id="edit-profile-bio"
            name="bio"
            rows={4}
            value={bio}
            onChange={(event) => {
              setBio(event.target.value);
              if (offlineError) setOfflineError(false);
            }}
            placeholder="A short line about what you're up to."
            disabled={isPending}
            aria-invalid={bioError ? true : undefined}
            aria-describedby={bioError ? bioFeedbackId : undefined}
            className={cn(
              "min-h-[120px] w-full resize-none rounded-field border bg-surface px-4 py-3.5 text-[15px] leading-[22px] text-ink placeholder:text-muted transition-colors focus:outline-none disabled:cursor-not-allowed disabled:bg-soft",
              bioError
                ? "border-danger focus:border-2 focus:border-danger"
                : "border-border focus:border-2 focus:border-focus"
            )}
          />

          {bioError ? (
            <p
              id={bioFeedbackId}
              role="alert"
              className="text-[14px] leading-[21px] text-danger"
            >
              {bioError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            type="submit"
            variant="primary"
            loading={isPending}
            loadingLabel="Saving..."
            trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
          >
            {showSaveError ? "Try again" : "Save changes"}
          </Button>

          {onCancel ? (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={onCancel}
            >
              Cancel
            </Button>
          ) : (
            <Link
              href="/profile"
              className="fr-focus-paper inline-flex min-h-[48px] items-center justify-center rounded-pill border border-border bg-surface px-6 text-[15px] font-semibold leading-5 text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-soft/60 active:scale-[0.96]"
            >
              Cancel
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
