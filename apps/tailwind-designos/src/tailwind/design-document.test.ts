import { describe, expect, it } from "vitest";
import { defaultTheme, themePresets } from "./theme-presets";
import { designDocumentToTheme, TAILWIND_KIT_ID, themeToDesignDocument } from "./design-document";

describe("Tailwind design-document bridge", () => {
  it("wraps a flat host theme in the kit-owned token group and round-trips it", () => {
    const design = themeToDesignDocument(defaultTheme, "site-123");

    expect(design).toEqual({
      schemaVersion: "1",
      siteId: "site-123",
      tokens: { [TAILWIND_KIT_ID]: defaultTheme },
    });
    expect(designDocumentToTheme(design)).toEqual(defaultTheme);
  });

  it("fills omitted token values from kit defaults and resolves manifest presets", () => {
    const design = themeToDesignDocument({ accent: "#123456" }, "site-456");
    expect(designDocumentToTheme(design)).toEqual({ ...defaultTheme, accent: "#123456" });

    const ocean = themePresets.find((preset) => preset.id === "ocean");
    expect(ocean).toBeDefined();
    expect(designDocumentToTheme(themeToDesignDocument(ocean!.theme, "site-456"))).toEqual(ocean!.theme);
  });
});
