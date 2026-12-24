export interface CropDimensions {
  imageWidth: number;
  imageHeight: number;
  frameSize: number;
  zoom: number;
}

export interface CropOffset {
  x: number;
  y: number;
}

export interface SourceCropRect {
  sx: number;
  sy: number;
  sSize: number;
}

export const AVATAR_MIN_ZOOM = 1;
export const AVATAR_MAX_ZOOM = 3;

export function clampZoom(zoom: number): number {
  return Math.min(AVATAR_MAX_ZOOM, Math.max(AVATAR_MIN_ZOOM, zoom));
}

export function getDisplayDimensions({
  imageWidth,
  imageHeight,
  frameSize,
  zoom,
}: CropDimensions): { width: number; height: number; scale: number } {
  const safeWidth = Math.max(1, imageWidth);
  const safeHeight = Math.max(1, imageHeight);
  const minSide = Math.min(safeWidth, safeHeight);
  const scale = (frameSize / minSide) * clampZoom(zoom);

  return {
    width: safeWidth * scale,
    height: safeHeight * scale,
    scale,
  };
}

/**
 * Clamps pan offsets so the image always covers the circular crop frame
 * with zero empty margins.
 */
export function clampCropOffset(
  offset: CropOffset,
  dims: CropDimensions
): CropOffset {
  const { width, height } = getDisplayDimensions(dims);
  const maxX = Math.max(0, (width - dims.frameSize) / 2);
  const maxY = Math.max(0, (height - dims.frameSize) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

/**
 * Converts preview-space pan + zoom back into exact natural-image pixel
 * coordinates for canvas.drawImage().
 */
export function computeSourceCropRect(
  offset: CropOffset,
  dims: CropDimensions
): SourceCropRect {
  const clamped = clampCropOffset(offset, dims);
  const { scale } = getDisplayDimensions(dims);

  const sSize = dims.frameSize / scale;
  const centerX = dims.imageWidth / 2 - clamped.x / scale;
  const centerY = dims.imageHeight / 2 - clamped.y / scale;

  const sx = Math.max(
    0,
    Math.min(dims.imageWidth - sSize, centerX - sSize / 2)
  );
  const sy = Math.max(
    0,
    Math.min(dims.imageHeight - sSize, centerY - sSize / 2)
  );

  return { sx, sy, sSize };
}
