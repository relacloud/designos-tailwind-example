# DesignOS Laravel Blade example

This is a dedicated Laravel 13 server-rendered runtime for the same three-page Northstar site bundled with the Tailwind authoring app. It consumes canonical `PageDocument` JSON and a generated DesignOS component registry, without embedding React or Vue in its runtime.

Laravel 13 requires PHP 8.3 or newer. Install PHP, Composer, and Node.js first; Laravel’s official [release notes](https://laravel.com/framework/docs/releases) and [installation guide](https://laravel.com/framework/docs/installation) describe the supported environment.

## Run locally

From the monorepo root, install the JavaScript workspace dependencies and the Laravel Composer dependencies:

```sh
pnpm install
cp apps/laravel-tailwind-example/.env.example apps/laravel-tailwind-example/.env
composer install --working-dir=apps/laravel-tailwind-example
```

The runtime artifacts are checked in independently at `resources/data/northstar-pages.json` and `resources/data/northstar-design.json`. To refresh both files from the canonical Tailwind source after editing that site, run this manual synchronization command:

```sh
node apps/laravel-tailwind-example/scripts/sync-artifacts.mjs
```

Build the stylesheet, then start Laravel:

```sh
pnpm --filter laravel-tailwind-example build
cd apps/laravel-tailwind-example
php artisan key:generate
php artisan serve
```

Open `http://127.0.0.1:8000/`, `/features`, or `/pricing`. The app uses the independently bundled page and design JSON files and does not require a database. Run its test suite with `php artisan test` from this directory.

The Laravel app consumes generated Blade artifacts; its build does not invoke the DesignOS compiler or depend on the authoring app. From `apps/tailwind-designos`, run `pnpm run compile:blade`, then copy the complete `dist/designos/blade/` directory into this app's `resources/views/vendor/designos/` directory. The copied directory contains the generated `.blade.php` views, `components.json`, and `registry.json`. `SiteController` loads the page collection and versioned design document separately, then passes the selected page document and design document as independent inputs to `BladePageRenderer`. The mappings come from the trusted generated registry—not from page JSON.

## Architecture and boundaries

`@designos/compiler-blade` generates Laravel-native `.blade.php` components from the shared `.lite.tsx` source subset and reports parity warnings for client-only behavior. `designos/renderer-blade` traverses a decoded DesignOS `PageDocument` using that generated registry. Each view receives the node, props, rendered default children, rendered named slots, parent ID, and slot name. It resolves legacy `children` into a single declared slot using the same rule as the shared renderer contract when the manifest says the component cannot have children.

The Laravel app owns site routing, its bundled page/design JSON artifacts, theme-to-CSS-variable conversion, and its Blade block templates. Theme values are validated before they become CSS. Blade templates print JSON text with normal escaped `{{ }}` output; only HTML returned by mapped, host-owned child templates is emitted as raw markup. The sample FAQ uses native `<details>` elements, and testimonials render as static cards because Blade does not inherit React state.

The Tailwind app remains the authoring UI. The React and Vue examples remain independent client runtimes. This Laravel integration does not change the shared editor, compiler pipeline, or React/Vue renderer APIs, and it does not add database persistence.
