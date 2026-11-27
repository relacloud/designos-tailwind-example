# DesignOS Tailwind Component Kit

This workspace package owns the canonical framework-neutral Tailwind component sources (`.lite.tsx`), stable component manifests, declared styles, compiler project, and kit manifest. Its manifest is `designos.kit.json`; source and manifest paths are package-relative and agree with `designos.project.json`.

## Consumption boundaries

- `@designos/tailwind-kit/editor` is the public authoring integration. It exposes the kit registry, catalog metadata, shared theme types, and React preview adapters used by the Tailwind authoring app.
- The React previews are editor-only, framework-specific adapters. They do not replace the `.lite.tsx` canonical sources or component manifests.
- Runtime consumers use generated target artifacts and their own renderer. They do not need this editor integration or the authoring app.
- The package does not own page/design documents, persistence, authentication, publishing, or consumer revisions.

## Compile consumer artifacts

From the repository root:

```bash
pnpm --filter @designos/tailwind-kit compile:react
pnpm --filter @designos/tailwind-kit compile:vue
pnpm --filter @designos/tailwind-kit compile:blade
```

The compiler writes target outputs under `packages/tailwind-kit/dist/designos/<target>/`. Copy the selected output manually into the matching React, Vue, or Laravel example's generated-artifact directory. Consumers must use those generated files as-is through their own renderer; do not edit them or import this package's source tree from consumer applications.

Run `pnpm kit:validate` at the repository root to validate this kit with the published DesignOS CLI. The command checks the kit manifest, safe paths, component identity, resources, and compiler-project inventory without compiling or writing artifacts. Publication of the Tailwind kit itself remains deferred until the architecture and release plan are approved.
