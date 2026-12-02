import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  base: mode === "pages" ? "/designos-tailwind-example/" : "/",
  plugins: [react(), tailwindcss()],
  esbuild: { jsx: "automatic" },
  build: { outDir: "dist/site", emptyOutDir: true },
  server: {
    allowedHosts: [],
  },
}));
