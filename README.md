# DesignOS Tailwind Examples

Examples and runtime applications for DesignOS built with Tailwind CSS.

The reusable framework-neutral Tailwind component kit lives in [`packages/tailwind-kit`](packages/tailwind-kit). It owns canonical `.lite.tsx` sources, component manifests, and declared styles. The authoring app owns compilation and passes the compiler-generated React component map to the editor.

Compile target artifacts from the authoring app:

```bash
pnpm --filter tailwind-designos compile:react
pnpm --filter tailwind-designos compile:vue
pnpm --filter tailwind-designos compile:blade
```

The compiler writes to `packages/tailwind-kit/dist/designos/<target>/`. Copy the selected target output manually into the corresponding consumer application's documented generated-artifact directory. React, Vue, and Laravel applications stay independently runnable, use their own renderer, and do not import kit source or invoke the compiler during their builds. Do not edit copied generated artifacts; refresh them from kit output when the kit changes.

Run `pnpm kit:validate` to validate the kit manifest, component identities and paths, resource declarations, and agreement with the compiler project using the DesignOS CLI. The same check runs in CI. This repository does not publish the Tailwind kit.
