import { describe, expect, it } from "vitest";
import { getInitials } from "@/components/ui/avatar";

describe("getInitials", () => {
  it("extracts two initials from a full name including Bosnian diacritics", () => {
    expect(getInitials("Anes Varupa")).toBe("AV");
    expect(getInitials("Harun Bilić")).toBe("HB");
    expect(getInitials("Čedomir Đurić")).toBe("ČĐ");
  });

  it("uses the first two characters for a single-word name", () => {
    expect(getInitials("Amar")).toBe("AM");
  });

  it("falls back cleanly when given an empty or whitespace name", () => {
    expect(getInitials("   ")).toBe("?");
  });
});
