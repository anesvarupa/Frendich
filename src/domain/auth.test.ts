import { describe, expect, it } from "vitest";
import {
  allocateUniqueFriendCode,
  getFirstName,
  pickAvatarTone,
  registerSchema,
  signInSchema,
} from "@/domain/auth";

describe("auth validation schemas", () => {
  it("accepts valid sign-in and register payloads including Bosnian names", () => {
    expect(
      signInSchema.parse({
        email: "  ANES@Example.com ",
        password: "secret-password",
      })
    ).toEqual({
      email: "anes@example.com",
      password: "secret-password",
    });

    expect(
      registerSchema.parse({
        name: "  Harun Bilić  ",
        email: "harun@example.com",
        password: "longpassword123",
      })
    ).toEqual({
      name: "Harun Bilić",
      email: "harun@example.com",
      password: "longpassword123",
    });
  });

  it("rejects invalid email and short password with exact Figma D35 copy", () => {
    const result = registerSchema.safeParse({
      name: "Harun Bilić",
      email: "anes@",
      password: "1234",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.email).toContain("Enter a complete email address.");
      expect(fields.password).toContain("Use at least 8 characters.");
    }
  });
});

describe("allocateUniqueFriendCode", () => {
  it("retries when a generated Friend ID already exists", async () => {
    const sequence = ["FR-7K2M9P", "FR-8P4D6R", "FR-2C9H4T"];
    let cursor = 0;

    const code = await allocateUniqueFriendCode(
      async (candidate) => candidate !== "FR-2C9H4T",
      () => sequence[cursor++] ?? "FR-999999",
      5
    );

    expect(code).toBe("FR-2C9H4T");
    expect(cursor).toBe(3);
  });

  it("throws cleanly if every retry collides", async () => {
    await expect(
      allocateUniqueFriendCode(
        async () => true,
        () => "FR-7K2M9P",
        3
      )
    ).rejects.toThrow(/unique permanent Friend ID/);
  });
});

describe("auth display helpers", () => {
  it("extracts first names and picks stable avatar tones", () => {
    expect(getFirstName("Harun Bilić")).toBe("Harun");
    expect(getFirstName("  Anes  ")).toBe("Anes");
    expect(pickAvatarTone("harun@example.com")).toBe(
      pickAvatarTone("harun@example.com")
    );
  });
});
