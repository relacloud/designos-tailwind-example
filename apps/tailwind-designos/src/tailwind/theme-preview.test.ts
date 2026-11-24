import { describe, expect, it } from "vitest";
import { getTailwindPreviewStyles } from "./theme-preview";

describe("getTailwindPreviewStyles", () => {
  it("maps preset values to preview-scoped CSS variables", () => {
    const css = getTailwindPreviewStyles({ bg0: "#0a1628", accent: "#3b82f6", fontSans: "Inter", radius: 10 });
    expect(css).toContain("--color-bg-0:#0a1628");
    expect(css).toContain("--color-green:#3b82f6");
    expect(css).toContain("--font-sans:\"Inter\",sans-serif");
    expect(css).toContain("--color-green-glow:rgba(59, 130, 246,0.12)");
    expect(css).toContain("fonts.googleapis.com/css2?family=Inter");
    expect(css).toContain("--radius-default:10px");
    expect(css).toContain("#designos-canvas-root");
  });

  it("rejects unsafe CSS values and returns an empty string for invalid input", () => {
    expect(getTailwindPreviewStyles({ accent: "red;body{display:none}", fontSans: "serif\";body" })).not.toContain("body{display:none}");
    expect(getTailwindPreviewStyles(null)).toBe("");
  });
});
