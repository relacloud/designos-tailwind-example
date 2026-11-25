# Vue render example

This Vite app renders the same framework-neutral five-block Tailwind starter `PageDocument` used by `apps/tailwind-designos`, using `@designos/renderer-vue` and a local Vue component map.

From the monorepo root:

```bash
pnpm --filter vue-tailwind-example dev
pnpm --filter vue-tailwind-example build
```

The page fixture intentionally remains authored as DesignOS JSON; only the component implementations are Vue-specific.

This app consumes generated Vue artifacts; it does not run the DesignOS compiler or depend on the authoring app at build time. From `apps/tailwind-designos`, run `pnpm run compile:vue`, then copy `dist/designos/vue/` into this app's `src/generated/tailwind/vue/` directory. Copy `apps/tailwind-designos/src/tailwind/multipage-site.json` to `src/generated/tailwind/site.json` when refreshing the bundled site fixture. The copied files are the app's local generated input and should not be edited manually.
