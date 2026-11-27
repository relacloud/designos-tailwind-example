import { describe, expect, it } from "vitest";
import { getTailwindPreviewStyles } from "./theme-preview";
import { themeToDesignDocument } from "./design-document";

describe("getTailwindPreviewStyles", () => {
  it("maps versioned kit design values to preview CSS variables and font resources", () => {
    const design = themeToDesignDocument({ bg0: "#0a1628", accent: "#3b82f6", fontSans: "Inter", radius: 10 }, "site-1");
    const css = getTailwindPreviewStyles(design);

    expect(css).toContain("--color-bg-0:#0a1628");
    expect(css).toContain("--color-green:#3b82f6");
    expect(css).toContain("--font-sans:\"Inter\",sans-serif");
    expect(css).toContain("--color-green-glow:rgba(59, 130, 246,0.12)");
    expect(css).toContain("fonts.googleapis.com/css2?family=Inter");
    expect(css).toContain("--radius-default:10px");
    expect(css).toContain("#designos-canvas-root");
  });

  it("rejects unsafe token values and returns an empty string for invalid documents", () => {
    const unsafe = themeToDesignDocument({ accent: "red;body{display:none}", fontSans: "serif\";body" }, "site-2");
    const css = getTailwindPreviewStyles(unsafe);

    expect(css).not.toContain("red;body{display:none}");
    expect(css).not.toContain("serif\";body");
    expect(getTailwindPreviewStyles(null)).toBe("");
  });
});
