// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TailwindThemeDesignPanel } from "./ThemeDesignPanel";

describe("TailwindThemeDesignPanel", () => {
  it("changes the site-level theme when a preset is chosen", () => {
    const onChange = vi.fn();
    render(<TailwindThemeDesignPanel value={{ accent: "#22c55e" }} onChange={onChange} />);
    expect(screen.getAllByRole("button", { name: /^Apply .* preset$/ })).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: "Apply Ocean preset" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ bg0: "#0a1628", accent: "#3b82f6", fontSans: "Inter", fontDisplay: "Sora" }));
  });
});
