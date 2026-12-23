import { describe, expect, it } from "vitest";
import {
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_NAME_MAX_LENGTH,
  profileUpdateSchema,
} from "@/domain/profile";

describe("profileUpdateSchema", () => {
  it("accepts Bosnian names and bios and trims surrounding spaces", () => {
    const parsed = profileUpdateSchema.parse({
      name: "  Harun Bilić  ",
      bio: "  Software student in Sarajevo. Happiest on a long walk by the Miljacka.  ",
    });

    expect(parsed).toEqual({
      name: "Harun Bilić",
      bio: "Software student in Sarajevo. Happiest on a long walk by the Miljacka.",
    });
  });

  it("normalizes an empty or whitespace-only bio to null", () => {
    const parsed = profileUpdateSchema.parse({
      name: "Anes Varupa",
      bio: "   ",
    });

    expect(parsed).toEqual({
      name: "Anes Varupa",
      bio: null,
    });
  });

  it("rejects empty names, overly long names, and overly long bios", () => {
    expect(() =>
      profileUpdateSchema.parse({ name: "   ", bio: "" })
    ).toThrow(/Enter your display name/);

    expect(() =>
      profileUpdateSchema.parse({
        name: "a".repeat(PROFILE_NAME_MAX_LENGTH + 1),
        bio: "",
      })
    ).toThrow(/80 characters or fewer/);

    expect(() =>
      profileUpdateSchema.parse({
        name: "Anes",
        bio: "č".repeat(PROFILE_BIO_MAX_LENGTH + 1),
      })
    ).toThrow(/200 characters or fewer/);
  });
});
