export type ClipboardCopyResult = "copied" | "manual";

export interface ClipboardWriter {
  writeText: (text: string) => Promise<void>;
}

/**
 * Copies text via the Clipboard API and gracefully falls back to a manual-copy
 * state whenever permissions or browser support prevent programmatic copying.
 */
export async function copyTextToClipboard(
  text: string,
  clipboard: ClipboardWriter | undefined = typeof navigator !== "undefined"
    ? navigator.clipboard
    : undefined
): Promise<ClipboardCopyResult> {
  if (!clipboard || typeof clipboard.writeText !== "function") {
    return "manual";
  }

  try {
    await clipboard.writeText(text);
    return "copied";
  } catch {
    return "manual";
  }
}
