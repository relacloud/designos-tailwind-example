import { describe, expect, it } from "vitest";
import { defaultTheme, googleFontOptions, resolveTheme, tailwindDesignManifest, themePresets } from "./theme-presets";

describe("Tailwind kit design manifest adapter", () => {
  it("derives a complete default theme and all upstream presets from kit-owned data", () => {
    expect(Object.keys(defaultTheme).sort()).toEqual(tailwindDesignManifest.tokens.map((token) => token.id).sort());
    expect(themePresets.map((preset) => preset.name)).toEqual([
      "Dark Minimal", "Ivory", "Clean", "Sand", "Amber", "Ocean", "Rosé", "Purple Haze", "Slate", "Forest",
    ]);
    for (const preset of tailwindDesignManifest.presets) {
      expect(Object.keys(preset.values).sort()).toEqual(tailwindDesignManifest.tokens.map((token) => token.id).sort());
    }
    for (const { theme } of themePresets) {
      expect(Object.keys(theme).sort()).toEqual(Object.keys(defaultTheme).sort());
    }
    expect(defaultTheme).toEqual(tailwindDesignManifest.presets[0]?.values);
  });

  it("resolves partial themes and derives font choices from the font token options", () => {
    expect(resolveTheme({ accent: "#123456" })).toEqual({ ...defaultTheme, accent: "#123456" });
    expect(googleFontOptions).toHaveLength(15);
    expect(googleFontOptions).toContain("Source Code Pro");
  });
});
