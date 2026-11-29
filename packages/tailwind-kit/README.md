# DesignOS Tailwind Component Kit

This workspace package owns the canonical framework-neutral Tailwind component sources (`.lite.tsx`), stable component manifests, declared styles, and kit manifest. Its manifest is `designos.kit.json`; source and manifest paths are package-relative. The kit does not contain editor preview components or compiler scripts.

## Consumption boundaries

- `@designos/tailwind-kit/registry` exposes the component manifests and framework-neutral catalog metadata used by the Tailwind authoring app.
- The authoring app chooses and runs its compiler. Its React compiler output supplies the editor's preview component map.
- Runtime consumers use generated target artifacts and their own renderer. They do not need the editor or authoring app at build time.
- The package does not own page/design documents, persistence, authentication, publishing, or consumer revisions.

## Compile artifacts

Compiler commands are owned by the authoring app, not by this package. From the repository root:

```bash
pnpm --filter tailwind-designos compile:react
pnpm --filter tailwind-designos compile:vue
pnpm --filter tailwind-designos compile:blade
```

The compiler writes target outputs under `packages/tailwind-kit/dist/designos/<target>/`. The authoring app imports the compiler-generated React `components` map for previews. Copy the selected runtime output into the matching React, Vue, or Laravel example's generated-artifact directory. Consumers use those generated files through their own renderer; do not edit them in place.

Run `pnpm kit:validate` at the repository root to validate the kit manifest, safe paths, component identity, resources, and source-project inventory. Validation does not compile or write artifacts. Publication of the Tailwind kit itself remains deferred until the architecture and release plan are approved.
