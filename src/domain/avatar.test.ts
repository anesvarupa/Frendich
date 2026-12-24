import { describe, expect, it } from "vitest";
import {
  AVATAR_MAX_BYTES,
  buildAvatarPublicUrl,
  detectImageMimeFromBytes,
  validateAvatarBytes,
  validateAvatarDataUrl,
} from "@/domain/avatar";

const TINY_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

const TINY_JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

const TINY_WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

describe("avatar binary validation", () => {
  it("detects PNG, JPEG, and WebP from magic bytes", () => {
    expect(detectImageMimeFromBytes(TINY_PNG_BYTES)).toBe("image/png");
    expect(detectImageMimeFromBytes(TINY_JPEG_BYTES)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(TINY_WEBP_BYTES)).toBe("image/webp");
  });

  it("rejects non-image payloads even when wrapped in an image data URL", () => {
    const fakeSvg = Buffer.from("<svg><script>alert(1)</script></svg>").toString(
      "base64"
    );
    const result = validateAvatarDataUrl(`data:image/png;base64,${fakeSvg}`);
    expect(result.ok).toBe(false);
  });

  it("rejects empty and oversized buffers", () => {
    expect(validateAvatarBytes(new Uint8Array()).ok).toBe(false);

    const oversized = new Uint8Array(AVATAR_MAX_BYTES + 1);
    oversized.set(TINY_PNG_BYTES, 0);
    expect(validateAvatarBytes(oversized).ok).toBe(false);
  });

  it("accepts a valid WebP data URL and builds a versioned avatar URL", () => {
    const dataUrl = `data:image/webp;base64,${Buffer.from(TINY_WEBP_BYTES).toString("base64")}`;
    const result = validateAvatarDataUrl(dataUrl);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.mimeType).toBe("image/webp");
      expect(result.byteLength).toBe(TINY_WEBP_BYTES.length);
    }

    expect(buildAvatarPublicUrl("user_123", 1700000000)).toBe(
      "/api/avatars/user_123?v=1700000000"
    );
  });
});
