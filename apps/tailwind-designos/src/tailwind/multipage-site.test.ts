import { describe, expect, it } from "vitest";
import { validatePage } from "@designos/core";
import site from "./multipage-site.json";
import { defaultTheme } from "./theme-presets";

describe("Tailwind multipage starter site", () => {
  it("contains valid, uniquely routed pages and leaves theme defaults to the kit manifest", () => {
    expect(site.name).toBe("Northstar Studio");
    expect(site.pages.map((page) => page.name)).toEqual(["Home", "Features", "Pricing"]);
    expect(new Set(site.pages.map((page) => page.path)).size).toBe(3);
    expect("theme" in site).toBe(false);
    expect(defaultTheme.accent).toBe("#22c55e");

    for (const page of site.pages) {
      const result = validatePage(page.document);
      expect(result.valid, `${page.name} should be a valid PageDocument`).toBe(true);
      expect(page.document.root.type).toBe("Page");
      expect(page.document.root.children.length).toBeGreaterThanOrEqual(5);
    }
  });
});
