# Vue render example

This Vite app renders the same framework-neutral five-block Tailwind starter `PageDocument` used by `apps/tailwind-designos`, using `@designos/renderer-vue` and a local Vue component map.

From the monorepo root:

```bash
pnpm --filter vue-tailwind-example dev
pnpm --filter vue-tailwind-example build
```

The page fixture intentionally remains authored as DesignOS JSON; only the component implementations are Vue-specific.
