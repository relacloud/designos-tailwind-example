# DesignOS Tailwind Examples

Examples and runtime applications for DesignOS built with Tailwind CSS.

The publishable DesignOS framework packages live in the [`design-os`](https://github.com/relacloud/design-os) repository. This repository contains the example applications and supporting Tailwind assets only.

`apps/tailwind-designos` is the authoring application and owns the published DesignOS compiler CLI. The React, Vue, and Laravel directories are independent consumer applications. Compile a target from the authoring app, then copy the generated directory from `apps/tailwind-designos/dist/designos/<target>/` into the matching example application's generated-artifact directory. Consumer builds do not invoke the compiler or reach into the authoring app.
