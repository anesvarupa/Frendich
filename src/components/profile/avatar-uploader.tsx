"use client";

import { Camera, Check, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import {
  removeAvatarAction,
  uploadAvatarAction,
} from "@/app/(app)/profile/actions";
import {
  AvatarCropDialog,
  type PendingCropImage,
} from "@/components/profile/avatar-crop-dialog";
import { Avatar, Button } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";
import { AVATAR_CLIENT_INPUT_MAX_BYTES } from "@/domain/avatar";

export interface AvatarUploaderProps {
  name: string;
  tone: AvatarTone;
  initialImageUrl: string | null;
  onImageChange?: (nextUrl: string | null) => void;
}

async function readImageDimensions(file: File): Promise<PendingCropImage> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const dimensions = await new Promise<{ width: number; height: number }>(
      (resolve, reject) => {
        const element = new Image();
        element.onload = () =>
          resolve({
            width: element.naturalWidth || element.width,
            height: element.naturalHeight || element.height,
          });
        element.onerror = () => reject(new Error("Could not decode image."));
        element.src = objectUrl;
      }
    );

    if (!dimensions.width || !dimensions.height) {
      throw new Error("Could not read image dimensions.");
    }

    return {
      objectUrl,
      naturalWidth: dimensions.width,
      naturalHeight: dimensions.height,
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

export function AvatarUploader({
  name,
  tone,
  initialImageUrl,
  onImageChange,
}: AvatarUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(initialImageUrl);
  const [pendingCrop, setPendingCrop] = useState<PendingCropImage | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return () => {
      if (pendingCrop) {
        URL.revokeObjectURL(pendingCrop.objectUrl);
      }
    };
  }, [pendingCrop]);

  function closeCropDialog() {
    setPendingCrop((current) => {
      if (current) {
        URL.revokeObjectURL(current.objectUrl);
      }
      return null;
    });
  }

  function handleSelectClick() {
    setFeedback(null);
    inputRef.current?.click();
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange.
    event.target.value = "";
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setFeedback({
        kind: "error",
        message: "Use a JPG, PNG, or WebP image for your profile photo.",
      });
      return;
    }

    if (file.size > AVATAR_CLIENT_INPUT_MAX_BYTES) {
      setFeedback({
        kind: "error",
        message: "Please choose an image smaller than 8 MB.",
      });
      return;
    }

    setFeedback(null);

    try {
      const prepared = await readImageDimensions(file);
      setPendingCrop((current) => {
        if (current) {
          URL.revokeObjectURL(current.objectUrl);
        }
        return prepared;
      });
    } catch {
      setFeedback({
        kind: "error",
        message: "Couldn't read that image file. Try a JPG, PNG, or WebP photo.",
      });
    }
  }

  function handleSaveCropped(dataUrl: string) {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await uploadAvatarAction(dataUrl);
        if (!result.ok) {
          setFeedback({ kind: "error", message: result.error });
          closeCropDialog();
          return;
        }

        setImageUrl(result.imageUrl);
        onImageChange?.(result.imageUrl);
        closeCropDialog();
        setFeedback({ kind: "success", message: "Profile photo updated." });
        router.refresh();
      } catch {
        setFeedback({
          kind: "error",
          message: "Couldn't upload your photo right now. Please try again.",
        });
        closeCropDialog();
      }
    });
  }

  function handleRemove() {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await removeAvatarAction();
        if (!result.ok) {
          setFeedback({ kind: "error", message: result.error });
          return;
        }

        setImageUrl(null);
        onImageChange?.(null);
        setFeedback({ kind: "success", message: "Profile photo removed." });
        router.refresh();
      } catch {
        setFeedback({
          kind: "error",
          message: "Couldn't remove your photo right now. Please try again.",
        });
      }
    });
  }

  return (
    <div className="border-b border-line pb-6">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={name} tone={tone} size="xl" imageUrl={imageUrl} />

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="space-y-0.5">
            <p className="text-[15px] font-semibold leading-5 text-ink">
              Profile photo
            </p>
            <p className="text-[13px] leading-[19px] text-muted">
              JPG, PNG, or WebP
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={inputRef}
              id="edit-profile-avatar-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Choose profile photo"
            />

            <Button
              type="button"
              variant="secondary"
              onClick={handleSelectClick}
              loading={isPending && !pendingCrop}
              loadingLabel="Updating..."
              leadingIcon={<Camera className="h-4 w-4" strokeWidth={1.9} />}
            >
              {imageUrl ? "Change photo" : "Upload photo"}
            </Button>

            {imageUrl ? (
              <Button
                type="button"
                variant="danger"
                onClick={handleRemove}
                disabled={isPending}
                leadingIcon={<Trash2 className="h-4 w-4" strokeWidth={1.9} />}
              >
                Remove
              </Button>
            ) : null}
          </div>

          <div className="min-h-[20px]">
            {feedback ? (
              <p
                role={feedback.kind === "error" ? "alert" : "status"}
                className={
                  feedback.kind === "error"
                    ? "text-[13px] font-medium leading-5 text-danger"
                    : "inline-flex items-center gap-1.5 text-[13px] font-medium leading-5 text-accent"
                }
              >
                {feedback.kind === "success" ? (
                  <Check
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={2.2}
                  />
                ) : null}
                <span>{feedback.message}</span>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {pendingCrop ? (
          <AvatarCropDialog
            image={pendingCrop}
            saving={isPending}
            onCancel={closeCropDialog}
            onSave={handleSaveCropped}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
