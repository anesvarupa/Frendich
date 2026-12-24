export type AllowedAvatarMime = "image/webp" | "image/jpeg" | "image/png";

/**
 * Maximum decoded binary size accepted by the server after client-side
 * 256x256 square cropping/compression (typical output is 10-30 KB).
 */
export const AVATAR_MAX_BYTES = 256 * 1024;

/**
 * Maximum original file size allowed in the browser file picker before
 * resizing on canvas.
 */
export const AVATAR_CLIENT_INPUT_MAX_BYTES = 8 * 1024 * 1024;

export const AVATAR_OUTPUT_DIMENSION = 256;

export type AvatarValidationResult =
  | {
      ok: true;
      mimeType: AllowedAvatarMime;
      dataBase64: string;
      byteLength: number;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Inspects leading file magic bytes so the server never trusts client-supplied
 * MIME headers or file extensions.
 */
export function detectImageMimeFromBytes(
  bytes: Uint8Array
): AllowedAvatarMime | null {
  // WebP: "RIFF" + 4 bytes size + "WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // JPEG: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  return null;
}

export function validateAvatarBytes(bytes: Uint8Array): AvatarValidationResult {
  if (bytes.byteLength === 0) {
    return {
      ok: false,
      error: "Please choose a photo before uploading.",
    };
  }

  if (bytes.byteLength > AVATAR_MAX_BYTES) {
    return {
      ok: false,
      error: "That image is too large. Please pick a smaller photo.",
    };
  }

  const detectedMime = detectImageMimeFromBytes(bytes);
  if (!detectedMime) {
    return {
      ok: false,
      error: "Use a JPG, PNG, or WebP image for your profile photo.",
    };
  }

  return {
    ok: true,
    mimeType: detectedMime,
    dataBase64: Buffer.from(bytes).toString("base64"),
    byteLength: bytes.byteLength,
  };
}

const DATA_URL_PREFIX = /^data:image\/(?:webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/;

export function validateAvatarDataUrl(
  rawDataUrl: string
): AvatarValidationResult {
  const trimmed = rawDataUrl.trim();
  const match = DATA_URL_PREFIX.exec(trimmed);
  if (!match?.[1]) {
    return {
      ok: false,
      error: "Use a JPG, PNG, or WebP image for your profile photo.",
    };
  }

  // Fast pre-check before allocating the decoded buffer.
  const estimatedBytes = Math.ceil((match[1].length * 3) / 4);
  if (estimatedBytes > AVATAR_MAX_BYTES + 16) {
    return {
      ok: false,
      error: "That image is too large. Please pick a smaller photo.",
    };
  }

  const decoded = Buffer.from(match[1], "base64");
  return validateAvatarBytes(decoded);
}

export function buildAvatarPublicUrl(
  userId: string,
  version: number = Date.now()
): string {
  return `/api/avatars/${encodeURIComponent(userId)}?v=${version}`;
}
