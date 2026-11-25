# React render example

This Vite app renders the same framework-neutral five-block Tailwind starter `PageDocument` used by `apps/tailwind-designos`, using `@designos/renderer-react` and a local React component map.

From the monorepo root:

```bash
pnpm --filter react-tailwind-example dev
pnpm --filter react-tailwind-example build
```

The page fixture intentionally remains authored as DesignOS JSON; only the component implementations are React-specific.
