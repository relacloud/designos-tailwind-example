# DesignOS Tailwind Examples

Examples and runtime applications for DesignOS built with Tailwind CSS.

The reusable framework-neutral Tailwind component kit is maintained in [`relacloud/tailwind-component-kit`](https://github.com/relacloud/tailwind-component-kit) and consumed here as the published [`@designos/tailwind-kit`](https://www.npmjs.com/package/@designos/tailwind-kit) package. It owns canonical `.lite.tsx` sources, component manifests, and declared styles. The authoring app owns compilation and passes the compiler-generated React component map to the editor.

Clone this repository with `git clone https://github.com/relacloud/designos-tailwind-example.git`, then run `pnpm install` to install the kit and workspace dependencies.

Compile target artifacts from the authoring app:

```bash
pnpm --filter tailwind-designos compile:react
pnpm --filter tailwind-designos compile:vue
pnpm --filter tailwind-designos compile:blade
```

The compiler reads the installed npm package and writes to `apps/tailwind-designos/node_modules/@designos/tailwind-kit/dist/designos/<target>/`. Copy the selected target output manually into the corresponding consumer application's documented generated-artifact directory. React, Vue, and Laravel applications stay independently runnable, use their own renderer, and do not import kit source or invoke the compiler during their builds. Do not edit copied generated artifacts; refresh them from kit output when the kit changes.

Run `pnpm kit:validate` locally with `DESIGNOS_CLI_PATH` pointing to a built DesignOS version-two CLI. The CI workflow checks out and builds the validator automatically, then validates the npm-installed kit. This repository does not publish the Tailwind kit.
