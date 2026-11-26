# DesignOS Tailwind Examples

Examples and runtime applications for DesignOS built with Tailwind CSS.

The publishable DesignOS framework packages live in the [`design-os`](https://github.com/relacloud/design-os) repository. This repository contains the example applications and supporting Tailwind assets only.

`apps/tailwind-designos` is the authoring application and owns the published DesignOS compiler CLI. The React, Vue, and Laravel directories are independent consumer applications. Compile a target from the authoring app, then copy the generated directory from `apps/tailwind-designos/dist/designos/<target>/` into the matching example application's generated-artifact directory. Consumer builds do not invoke the compiler or reach into the authoring app.

The repository-root [`designos.kit.json`](designos.kit.json) is the kit catalog for the canonical framework-neutral Tailwind sources. It inventories the active compiler project without moving its files. Run `pnpm kit:validate` to check package metadata, component identities, source/manifest paths, declared assets and styles, and consistency with the compiler project. The same check runs in CI.
