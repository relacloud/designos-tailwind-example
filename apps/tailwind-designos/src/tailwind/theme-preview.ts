import { validateDesign, type DesignDocument } from "@designos/core";
import type { ThemeConfig } from "@designos/tailwind-kit/registry";
import { designDocumentToTheme } from "./design-document";
import { tailwindDesignManifest } from "./theme-presets";

const fontOptions = new Set(tailwindDesignManifest.tokens.flatMap((token) =>
  token.type === "font-family" ? token.options.map((option) => option.value) : [],
));
const safeColor = (value: unknown): value is string => typeof value === "string" && /^#[\da-f]{3,8}$/i.test(value);

export function getTailwindPreviewStyles(value: unknown): string {
  if (!validateDesign(value).valid) return "";
  const theme = designDocumentToTheme(value as DesignDocument);
  const declarations: string[] = [];

  for (const token of tailwindDesignManifest.tokens) {
    const tokenValue = theme[token.id as keyof ThemeConfig];
    if (token.type === "color" && safeColor(tokenValue)) {
      declarations.push(`${token.cssVariable}:${tokenValue}`);
    } else if (token.type === "font-family" && typeof tokenValue === "string" && fontOptions.has(tokenValue)) {
      const fallback = token.id === "fontMono" ? "monospace" : "sans-serif";
      declarations.push(`${token.cssVariable}:"${tokenValue}",${fallback}`);
    } else if (token.type === "number" && typeof tokenValue === "number" && Number.isFinite(tokenValue)) {
      const bounded = Math.min(token.max, Math.max(token.min, tokenValue));
      declarations.push(`${token.cssVariable}:${bounded}${token.unit ?? ""}`);
    }
  }

  const selectedFonts = [theme.fontSans, theme.fontDisplay, theme.fontMono].filter((font) => fontOptions.has(font));
  const uniqueFonts = [...new Set(selectedFonts)];
  const accentRgb = safeColor(theme.accent) ? hexToRgb(theme.accent) : undefined;
  if (accentRgb) declarations.push(`--color-accent-rgb:${accentRgb}`, `--color-green-glow:rgba(${accentRgb},0.12)`, `--color-green-glow2:rgba(${accentRgb},0.06)`);
  const fontImport = uniqueFonts.length
    ? `@import url("https://fonts.googleapis.com/css2?${uniqueFonts.map((font) => `family=${encodeURIComponent(font)}:wght@400;500;600;700`).join("&")}&display=swap");`
    : "";
  return declarations.length ? `${fontImport}:root{${declarations.join(";")}} #designos-canvas-root{min-height:100vh;background:var(--color-bg-0);color:var(--color-text-0);font-family:var(--font-sans)}` : "";
}

function hexToRgb(hex: string): string | undefined {
  const normalized = hex.slice(1);
  const full = normalized.length === 3 ? [...normalized].map((digit) => digit + digit).join("") : normalized;
  if (full.length !== 6) return undefined;
  const values = [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
  return values.every(Number.isFinite) ? values.join(", ") : undefined;
}
