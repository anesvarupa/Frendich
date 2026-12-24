"use client";

import { Move, X, ZoomIn, ZoomOut } from "lucide-react";
import * as m from "motion/react-m";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { Button } from "@/components/ui";
import { AVATAR_OUTPUT_DIMENSION } from "@/domain/avatar";
import {
  AVATAR_MAX_ZOOM,
  AVATAR_MIN_ZOOM,
  clampCropOffset,
  clampZoom,
  computeSourceCropRect,
  getDisplayDimensions,
  type CropOffset,
} from "@/domain/avatar-crop";

const CROP_FRAME_SIZE = 240;

export interface PendingCropImage {
  objectUrl: string;
  naturalWidth: number;
  naturalHeight: number;
}

export interface AvatarCropDialogProps {
  image: PendingCropImage;
  saving: boolean;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
}

export function AvatarCropDialog({
  image,
  saving,
  onCancel,
  onSave,
}: AvatarCropDialogProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    initialOffset: CropOffset;
  } | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const dims = {
    imageWidth: image.naturalWidth,
    imageHeight: image.naturalHeight,
    frameSize: CROP_FRAME_SIZE,
    zoom,
  };

  const display = getDisplayDimensions(dims);
  const clampedOffset = clampCropOffset(offset, dims);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, saving]);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (saving) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialOffset: clampedOffset,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const nextOffset = {
      x: drag.initialOffset.x + (event.clientX - drag.startX),
      y: drag.initialOffset.y + (event.clientY - drag.startY),
    };
    setOffset(clampCropOffset(nextOffset, dims));
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragOriginRef.current = null;
    setIsDragging(false);
  }

  function handleZoomChange(nextZoom: number) {
    const safeZoom = clampZoom(nextZoom);
    setZoom(safeZoom);
    setOffset((prev) =>
      clampCropOffset(prev, {
        ...dims,
        zoom: safeZoom,
      })
    );
  }

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (saving) {
      return;
    }
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.12 : -0.12;
    handleZoomChange(zoom + step);
  }

  function handleConfirmCrop() {
    const imgElement = imageRef.current;
    if (!imgElement) {
      return;
    }

    const { sx, sy, sSize } = computeSourceCropRect(clampedOffset, dims);
    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_OUTPUT_DIMENSION;
    canvas.height = AVATAR_OUTPUT_DIMENSION;

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      imgElement,
      sx,
      sy,
      sSize,
      sSize,
      0,
      0,
      AVATAR_OUTPUT_DIMENSION,
      AVATAR_OUTPUT_DIMENSION
    );

    const webp = canvas.toDataURL("image/webp", 0.86);
    const dataUrl = webp.startsWith("data:image/webp;base64,")
      ? webp
      : canvas.toDataURL("image/jpeg", 0.88);

    onSave(dataUrl);
  }

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onCancel();
        }
      }}
    >
      <m.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-avatar-title"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[400px] space-y-5 rounded-feature border border-line bg-paper p-6 shadow-[0_20px_50px_rgba(29,48,40,0.2)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="crop-avatar-title"
              className="font-display text-[20px] font-bold leading-6 tracking-[-0.02em] text-ink"
            >
              Adjust photo
            </h2>
            <p className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-muted">
              <Move aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Drag to position and use the slider to zoom.</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close photo cropper"
            className="fr-focus-paper inline-flex h-8 w-8 items-center justify-center rounded-pill text-muted transition-colors hover:bg-soft hover:text-ink cursor-pointer disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="flex justify-center py-1">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onWheel={handleWheel}
            style={{ width: CROP_FRAME_SIZE, height: CROP_FRAME_SIZE }}
            className={`relative overflow-hidden rounded-pill bg-soft ring-2 ring-accent/25 touch-none select-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- Renders local blob preview for interactive canvas cropping. */}
            <img
              ref={imageRef}
              src={image.objectUrl}
              alt="Crop preview"
              draggable={false}
              style={{
                width: display.width,
                height: display.height,
                left: (CROP_FRAME_SIZE - display.width) / 2 + clampedOffset.x,
                top: (CROP_FRAME_SIZE - display.height) / 2 + clampedOffset.y,
              }}
              className="pointer-events-none absolute max-w-none select-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 px-1">
          <ZoomOut
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-muted"
            strokeWidth={1.9}
          />
          <input
            type="range"
            aria-label="Zoom"
            min={AVATAR_MIN_ZOOM}
            max={AVATAR_MAX_ZOOM}
            step={0.02}
            value={zoom}
            disabled={saving}
            onChange={(event) => handleZoomChange(Number(event.target.value))}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-pill bg-line accent-accent"
          />
          <ZoomIn
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-muted"
            strokeWidth={1.9}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleConfirmCrop}
            loading={saving}
            loadingLabel="Saving..."
          >
            Save photo
          </Button>
        </div>
      </m.div>
    </m.div>
  );
}
