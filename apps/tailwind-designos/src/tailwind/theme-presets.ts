import type { KitDesignManifest } from "@designos/core";
import tailwindDesignJson from "@designos/tailwind-kit/design";
import type { ThemeConfig } from "@designos/tailwind-kit/registry";

export const tailwindDesignManifest = tailwindDesignJson as KitDesignManifest;

export interface ThemePreset {
  id: string;
  name: string;
  theme: ThemeConfig;
}

export function resolveTheme(theme?: Partial<ThemeConfig>): ThemeConfig {
  const values = Object.fromEntries(tailwindDesignManifest.tokens.map((token) => [
    token.id,
    theme?.[token.id as keyof ThemeConfig] ?? token.default,
  ]));
  return values as unknown as ThemeConfig;
}

export const defaultTheme = resolveTheme();

export const themePresets: ThemePreset[] = tailwindDesignManifest.presets.map((preset) => ({
  id: preset.id,
  name: preset.name,
  theme: resolveTheme(preset.values as Partial<ThemeConfig>),
}));

const fontToken = tailwindDesignManifest.tokens.find((token) => token.id === "fontSans");
export const googleFontOptions = fontToken && "options" in fontToken
  ? fontToken.options.map((option) => option.value)
  : [];
