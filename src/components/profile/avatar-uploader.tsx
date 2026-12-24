"use client";

import { Camera, Check, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import {
  removeAvatarAction,
  uploadAvatarAction,
} from "@/app/(app)/profile/actions";
import { Avatar, Button } from "@/components/ui";
import type { AvatarTone } from "@/components/ui/avatar";
import {
  AVATAR_CLIENT_INPUT_MAX_BYTES,
  AVATAR_OUTPUT_DIMENSION,
} from "@/domain/avatar";

export interface AvatarUploaderProps {
  name: string;
  tone: AvatarTone;
  initialImageUrl: string | null;
}

/**
 * Center-crops any user-selected image to a crisp 256x256 square and encodes it
 * as WebP (falling back to JPEG if WebP canvas encoding is unavailable).
 */
async function resizeImageFileToSquareDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Could not decode image."));
      element.src = objectUrl;
    });

    const sourceWidth = img.naturalWidth || img.width;
    const sourceHeight = img.naturalHeight || img.height;
    if (!sourceWidth || !sourceHeight) {
      throw new Error("Could not read image dimensions.");
    }

    const side = Math.min(sourceWidth, sourceHeight);
    const sx = Math.floor((sourceWidth - side) / 2);
    const sy = Math.floor((sourceHeight - side) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_OUTPUT_DIMENSION;
    canvas.height = AVATAR_OUTPUT_DIMENSION;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      img,
      sx,
      sy,
      side,
      side,
      0,
      0,
      AVATAR_OUTPUT_DIMENSION,
      AVATAR_OUTPUT_DIMENSION
    );

    const webp = canvas.toDataURL("image/webp", 0.86);
    if (webp.startsWith("data:image/webp;base64,")) {
      return webp;
    }

    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AvatarUploader({
  name,
  tone,
  initialImageUrl,
}: AvatarUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(initialImageUrl);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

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

    let dataUrl: string;
    try {
      dataUrl = await resizeImageFileToSquareDataUrl(file);
    } catch {
      setFeedback({
        kind: "error",
        message: "Couldn't read that image file. Try a JPG, PNG, or WebP photo.",
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await uploadAvatarAction(dataUrl);
        if (!result.ok) {
          setFeedback({ kind: "error", message: result.error });
          return;
        }

        setImageUrl(result.imageUrl);
        setFeedback({ kind: "success", message: "Profile photo updated." });
        router.refresh();
      } catch {
        setFeedback({
          kind: "error",
          message: "Couldn't upload your photo right now. Please try again.",
        });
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
              JPG, PNG, or WebP. Automatically cropped to a crisp square.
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
              loading={isPending}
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
    </div>
  );
}
