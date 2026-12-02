# Tailwind in DesignOS

This app imports Tailwind's reusable landing-page blocks into DesignOS. The Tailwind editor stores blocks as `{ id, type, variant, props }`; the adapter converts those blocks into DesignOS `PageNode` objects and renders the existing block implementations through DesignOS's component map.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter tailwind-designos dev
```

Then open the Vite URL shown in the terminal.

## GitHub Pages

The `tailwind-designos-pages.yml` workflow builds this app from `main` and deploys it to GitHub Pages at `https://relacloud.github.io/designos-tailwind-example/`. The Pages build uses the repository subpath; local development and the regular production build continue to use `/`.

GitHub Pages serves this app as a static site. Projects and editor drafts stay in the current browser's `localStorage`, and do not sync to a server. The Page Assistant requires a separately hosted backend configured with `VITE_PAGE_AGENT_API_URL`; the default `/api/page-agent` endpoint is not provided by Pages. The demo publish adapters also do not persist or deploy projects.

## Maintain the app

- Add, duplicate, delete, reorder, and select blocks using the DesignOS editor.
- Edit block fields through the DesignOS inspector.
- Use DesignOS's JSON drawer, undo/redo, keyboard shortcuts, and autosave.
- Update `src/tailwind/multipage-site.json` to change the Northstar starter site's pages, routes, or shared theme.
- Add app-specific starter-site and dashboard behavior in this application; canonical components and manifests are owned by `@designos/tailwind-kit`.
- The app imports component metadata from `@designos/tailwind-kit/registry` and uses the React compiler's generated, type-keyed component map for editor previews.
- Each kit `.lite.tsx` file is the framework-neutral canonical source. React, Vue, and Blade components are generated from those sources by the compiler; the kit does not provide handwritten React preview adapters.
- Use the **Container** block from the Layout category to nest other DesignOS components. It exposes a default `Container content` slot and supports narrow, wide, and full-width layouts.

The original Tailwind editor-specific stores, routes, publishing layer, and selection wrappers are intentionally not copied; DesignOS owns the editor, while this app owns the dashboard and its project model.

## Dashboard and projects

The app opens to an Tailwind-styled dashboard with **Start from scratch** and **Use the Tailwind starter** flows. The dashboard lists local sites and supports search, draft/published filtering, rename, duplicate, and delete actions. Demo projects remain drafts; the Published filter is a UI scaffold until a host defines what publish means. Each project contains one or more pages, a shared site theme, and site settings. The app owns page creation, selection, rename, duplicate, delete, route selection, and project/page storage. DesignOS is keyed and remounted for the selected page, and remains a single-page editor.

Use the page control beside the editor's Dashboard button to create pages, switch the active page, rename or duplicate a page, and delete pages. A site must keep at least one page. Pages have stable IDs, separate display names and paths, and independent `PageDocument`s. Duplicating a page creates fresh page and node IDs; renaming changes its display name without silently changing its path or the document's metadata title. Deleting a page also attempts to remove its page-scoped editor draft and local history entry.

Project records live in this browser's `localStorage` under `tailwind-designos:projects:v1`. A fresh install is seeded with the three-page Northstar site (Home, Features, Pricing); **Use the Tailwind starter** makes a separate editable copy. Existing local projects are preserved. Editor autosaves use a separate key for each project and page; the active page ID is kept in the project record and route. Invalid project data is not overwritten; the app falls back to a starter project and reports that persistence is unavailable. Projects are browser-local only: there is no account sync, server database, hosting, or deployment integration in this demo.

## Compile artifacts for the runtime examples

The standalone [Tailwind Component Kit](https://github.com/relacloud/tailwind-component-kit) repository publishes the framework-neutral DesignOS component sources and manifests as [`@designos/tailwind-kit`](https://www.npmjs.com/package/@designos/tailwind-kit). This authoring app consumes that npm package and owns the compiler dependency and export commands. React previews are generated before this app's dev server, tests, and production build, then imported from the compiler output and passed to the editor. The React, Vue, and Laravel examples are independent consumer applications; they do not import this app's source tree or run the compiler during their own builds.

Compile target artifacts from the authoring app:

```bash
pnpm --filter tailwind-designos compile:react
pnpm --filter tailwind-designos compile:vue
pnpm --filter tailwind-designos compile:blade
```

The compiler reads the installed npm package and writes generated artifacts to `apps/tailwind-designos/node_modules/@designos/tailwind-kit/dist/designos/<target>`. Copy the selected target output manually into the corresponding example application's documented generated-artifact directory. The copied files are the consumer application's input and must be refreshed whenever the shared `.lite.tsx` sources change.

The compiler output is portable: it contains generated components, the static `styles/designos.css` artifact, and the component manifests or registry required by the matching published renderer. Do not edit generated files in the consumer applications. The stylesheet is copied with the target output; consumers do not run Tailwind source scanning or the DesignOS compiler.

After copying the relevant target artifacts, run either client example independently from the repository root:

```bash
pnpm --filter react-tailwind-example dev
pnpm --filter vue-tailwind-example dev
```

The Home, Features, and Pricing links switch the rendered `PageDocument` by path. The page JSON and shared theme are compiled into each client bundle; the examples deliberately do not read Tailwind's browser `localStorage`. Changes made interactively in the authoring dashboard therefore do not automatically publish to these static examples. A consuming application can replace the bundled JSON with data from its own API or deployment contract.

The page and design publish buttons remain host contracts. The local demo adapters illustrate callbacks and revisions, not durable production publishing. A real app developer should replace those adapters with authenticated, tenant-scoped persistence/deployment logic appropriate to their product.

## Site design

Use **Design** in the editor toolbar to change the shared Tailwind theme. The panel includes all ten Tailwind presets; expandable background, text, accent, and border color groups; body, display, and mono font selectors; and separate default/large radius controls. Edits update the page preview immediately inside its iframe, including the selected Google Font families. They are kept as temporary editor-session state and are not part of page undo/redo, autosave, or page publishing. Choose **Publish Design** to invoke the host's separate `DesignPublisher` contract. The demo adapter is illustrative; a consuming app decides what its design publisher does.

## Editor appearance

Use the Sun/Moon control beside **Preview** to switch the DesignOS editor chrome between dark and light. This editor-owned preference styles the toolbar, panels, drawers, and workspace chrome only; the authored page stays in its isolated preview iframe with its own page and site-design styles unchanged. The preference is stored separately as `designos:editor-appearance:v1`; it does not update page JSON, project data, or the shared site theme.

## Page Assistant backend

Tailwind is wired to a browser-safe `PageAgent` adapter in `src/page-agent.ts`. It sends chat requests to `/api/page-agent` by default. Override the endpoint for a deployed backend with:

```bash
VITE_PAGE_AGENT_API_URL=https://your-saas.example.com/api/page-agent
```

Do not put an AI provider key in a `VITE_*` variable. The backend endpoint must authenticate the current user and tenant, call the model provider server-side, and return JSON in this shape:

```json
{
  "message": "Updated the hero headline.",
  "summary": "Updated the hero headline",
  "candidatePage": { "version": "1.1.0", "meta": {}, "root": {} },
  "baseRevision": "page-revision-17"
}
```

`candidatePage` is optional for conversational responses. When it is present, the editor validates it and immediately applies it as one `agent` version-history entry. Invalid candidates are rejected without changing the page. The browser adapter never receives or stores the provider API key. Implementing `/api/page-agent`, the model-provider SDK call, authentication, and tenant enforcement is intentionally outside this DesignOS repository; a consuming SaaS application supplies that endpoint.
