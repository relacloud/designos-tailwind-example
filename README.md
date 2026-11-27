# DesignOS Tailwind Examples

Examples and runtime applications for DesignOS built with Tailwind CSS.

The reusable framework-neutral Tailwind component kit lives in [`packages/tailwind-kit`](packages/tailwind-kit). It owns the canonical `.lite.tsx` sources, component manifests, compiler project, global/component styles, and the editor integration subpath. The authoring app consumes `@designos/tailwind-kit/editor`; its page/design editing, persistence, and publisher callbacks remain app-owned.

Compile target artifacts from the kit package:

```bash
pnpm --filter @designos/tailwind-kit compile:react
pnpm --filter @designos/tailwind-kit compile:vue
pnpm --filter @designos/tailwind-kit compile:blade
```

The compiler writes to `packages/tailwind-kit/dist/designos/<target>/`. Copy the selected target output manually into the corresponding consumer application's documented generated-artifact directory. React, Vue, and Laravel applications stay independently runnable, use their own renderer, and do not import kit source or invoke the compiler during their builds. Do not edit copied generated artifacts; refresh them from kit output when the kit changes.

Run `pnpm kit:validate` to validate the kit manifest, component identities and paths, resource declarations, and agreement with the compiler project using the DesignOS CLI. The same check runs in CI. This repository does not publish the Tailwind kit.
