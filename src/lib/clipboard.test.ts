import { describe, expect, it } from "vitest";
import { copyTextToClipboard } from "@/lib/clipboard";

describe("copyTextToClipboard", () => {
  it("returns copied when writeText resolves", async () => {
    let written = "";
    const result = await copyTextToClipboard("FR-7K2M9P", {
      writeText: async (text) => {
        written = text;
      },
    });

    expect(result).toBe("copied");
    expect(written).toBe("FR-7K2M9P");
  });

  it("falls back to manual copy when clipboard is unavailable or rejects", async () => {
    expect(await copyTextToClipboard("FR-7K2M9P", undefined)).toBe("manual");

    const rejected = await copyTextToClipboard("FR-7K2M9P", {
      writeText: async () => {
        throw new Error("Permission denied");
      },
    });
    expect(rejected).toBe("manual");
  });
});
