import { z } from "zod";
import { countUnicodeCodePoints } from "@/domain/answer";

export const PROFILE_NAME_MAX_LENGTH = 80;
export const PROFILE_BIO_MAX_LENGTH = 200;

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .transform((value) => value.trim())
    .superRefine((value, ctx) => {
      const length = countUnicodeCodePoints(value);
      if (length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter your display name.",
        });
      } else if (length > PROFILE_NAME_MAX_LENGTH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Use ${PROFILE_NAME_MAX_LENGTH} characters or fewer for your display name.`,
        });
      }
    }),
  bio: z
    .string()
    .transform((value) => value.trim())
    .superRefine((value, ctx) => {
      if (countUnicodeCodePoints(value) > PROFILE_BIO_MAX_LENGTH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Use ${PROFILE_BIO_MAX_LENGTH} characters or fewer for your bio.`,
        });
      }
    })
    .transform((value) => (value.length === 0 ? null : value)),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
