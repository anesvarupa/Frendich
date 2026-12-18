import { z } from "zod";

export const ANSWER_MIN_LENGTH = 1;
export const ANSWER_MAX_LENGTH = 280;

export type AnswerValidationResult =
  | {
      ok: true;
      value: string;
      length: number;
    }
  | {
      ok: false;
      code: "empty";
      message: string;
      length: 0;
    }
  | {
      ok: false;
      code: "too_long";
      message: string;
      length: number;
      overBy: number;
    };

/**
 * Counts Unicode code points so emoji and Bosnian diacritics are measured
 * consistently instead of UTF-16 code units.
 */
export function countUnicodeCodePoints(text: string): number {
  return [...text].length;
}

export function formatOverLimitMessage(overBy: number): string {
  const unit = overBy === 1 ? "character" : "characters";
  return `Your answer is ${overBy} ${unit} over the limit.`;
}

export function validateAnswer(raw: string): AnswerValidationResult {
  const trimmed = raw.trim();
  const length = countUnicodeCodePoints(trimmed);

  if (length < ANSWER_MIN_LENGTH) {
    return {
      ok: false,
      code: "empty",
      message: "Write an answer before sharing.",
      length: 0,
    };
  }

  if (length > ANSWER_MAX_LENGTH) {
    const overBy = length - ANSWER_MAX_LENGTH;
    return {
      ok: false,
      code: "too_long",
      message: formatOverLimitMessage(overBy),
      length,
      overBy,
    };
  }

  return {
    ok: true,
    value: trimmed,
    length,
  };
}

export const answerBodySchema = z
  .string()
  .transform((value) => value.trim())
  .superRefine((value, ctx) => {
    const result = validateAnswer(value);
    if (!result.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: result.message,
      });
    }
  });

export function isQuestionOpen(
  closesAt: Date,
  now: Date = new Date()
): boolean {
  return now.getTime() < closesAt.getTime();
}
