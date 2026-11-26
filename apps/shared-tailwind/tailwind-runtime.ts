import type { DesignDocument } from "@designos/core";

export interface TailwindRuntimeTheme {
  bg0: string; bg1: string; bg2: string; bg3: string; bg4: string; bg5: string;
  text0: string; text1: string; text2: string; text3: string;
  accent: string; accentDim: string;
  borderDefault: string; borderSubtle: string; borderHover: string;
  fontSans: string; fontDisplay: string; fontMono: string;
  radius: number; radiusLg: number;
}

function token(design: DesignDocument, group: string, key: string, fallback: string | number): string | number {
  const value = design.tokens[group]?.[key];
  return typeof value === "string" || typeof value === "number" ? value : fallback;
}

export function tailwindRuntimeTheme(design: DesignDocument): TailwindRuntimeTheme {
  const value = (group: string, key: string, fallback: string) => String(token(design, group, key, fallback));
  const number = (key: string, fallback: number) => Number(token(design, "radii", key, fallback));
  return {
    bg0: value("colors", "bg0", "#09090b"), bg1: value("colors", "bg1", "#0f0f12"), bg2: value("colors", "bg2", "#18181b"),
    bg3: value("colors", "bg3", "#1e1e23"), bg4: value("colors", "bg4", "#27272a"), bg5: value("colors", "bg5", "#303036"),
    text0: value("colors", "text0", "#fafafa"), text1: value("colors", "text1", "#a1a1aa"), text2: value("colors", "text2", "#71717a"), text3: value("colors", "text3", "#52525b"),
    accent: value("colors", "accent", "#22c55e"), accentDim: value("colors", "accentDim", "#16a34a"),
    borderDefault: value("colors", "borderDefault", "#2a2a2f"), borderSubtle: value("colors", "borderSubtle", "#1f1f24"), borderHover: value("colors", "borderHover", "#3a3a3f"),
    fontSans: value("fonts", "fontSans", "DM Sans"), fontDisplay: value("fonts", "fontDisplay", "Space Grotesk"), fontMono: value("fonts", "fontMono", "JetBrains Mono"),
    radius: number("radius", 8), radiusLg: number("radiusLg", 12),
  };
}

export function tailwindThemeVariables(design: DesignDocument): Record<string, string> {
  const theme = tailwindRuntimeTheme(design);
  const accent = theme.accent.replace(/^#/, "");
  const normalized = accent.length === 3 ? accent.split("").map((char) => `${char}${char}`).join("") : accent;
  const rgb = /^[\da-f]{6}$/i.test(normalized)
    ? [0, 2, 4].map((index) => Number.parseInt(normalized.slice(index, index + 2), 16)).join(", ")
    : "34, 197, 94";
  const font = (name: string, fallback: string) => `"${name.replace(/["\\]/g, "")}", ${fallback}`;
  const baseRadius = Math.max(0, theme.radius);
  const largeRadius = Math.max(baseRadius, theme.radiusLg);

  return {
    "--color-bg-0": theme.bg0, "--color-bg-1": theme.bg1, "--color-bg-2": theme.bg2, "--color-bg-3": theme.bg3, "--color-bg-4": theme.bg4, "--color-bg-5": theme.bg5,
    "--color-text-0": theme.text0, "--color-text-1": theme.text1, "--color-text-2": theme.text2, "--color-text-3": theme.text3,
    "--color-green": theme.accent, "--color-green-dim": theme.accentDim, "--color-green-glow": `rgba(${rgb}, 0.12)`, "--color-green-glow2": `rgba(${rgb}, 0.06)`, "--color-accent-rgb": rgb,
    "--color-border-default": theme.borderDefault, "--color-border-subtle": theme.borderSubtle, "--color-border-hover": theme.borderHover,
    "--font-sans": font(theme.fontSans, "ui-sans-serif, system-ui, sans-serif"), "--font-display": font(theme.fontDisplay, "ui-sans-serif, system-ui, sans-serif"), "--font-mono": font(theme.fontMono, "ui-monospace, monospace"),
    "--radius-sm": `${Math.round(baseRadius / 2)}px`, "--radius-md": `${baseRadius}px`, "--radius-lg": `${largeRadius}px`, "--radius-xl": `${largeRadius + Math.round(baseRadius / 2)}px`, "--radius-2xl": `${largeRadius * 2}px`,
  };
}
