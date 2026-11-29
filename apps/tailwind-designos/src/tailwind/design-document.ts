import { DESIGN_SCHEMA_VERSION, type DesignDocument } from "@designos/core";
import type { ThemeConfig } from "@designos/tailwind-kit/registry";
import { resolveTheme, tailwindDesignManifest } from "./theme-presets";

export const TAILWIND_KIT_ID = "@designos/tailwind-kit";

export function themeToDesignDocument(theme: Partial<ThemeConfig>, siteId: string): DesignDocument {
  return {
    schemaVersion: DESIGN_SCHEMA_VERSION,
    siteId,
    tokens: {
      [TAILWIND_KIT_ID]: Object.fromEntries(Object.entries(resolveTheme(theme))),
    },
  };
}

export function designDocumentToTheme(design: DesignDocument): ThemeConfig {
  const values = design.tokens[TAILWIND_KIT_ID] ?? {};
  const theme = Object.fromEntries(tailwindDesignManifest.tokens.map((token) => [
    token.id,
    values[token.id] ?? token.default,
  ]));
  return resolveTheme(theme as Partial<ThemeConfig>);
}
