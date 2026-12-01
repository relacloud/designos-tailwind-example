# DesignOS Laravel Blade example

This is a dedicated Laravel 13 server-rendered runtime for a sample Northstar site. It consumes canonical `PageDocument` JSON and a generated DesignOS component registry, without embedding React or Vue in its runtime. The Laravel app is an independent consumer; it does not import, invoke, or read the Tailwind authoring app.

Laravel 13 requires PHP 8.3 or newer. Install PHP, Composer, and Node.js first; Laravel’s official [release notes](https://laravel.com/framework/docs/releases) and [installation guide](https://laravel.com/docs/installation) describe the supported environment.

## Run locally

From this app directory, install the Laravel Composer dependencies:

```sh
composer install
cp .env.example .env
php artisan key:generate
```

The runtime inputs are checked in independently:

- `resources/data/northstar-pages.json` contains the page collection.
- `resources/data/northstar-design.json` contains the versioned global design document.
- `resources/views/vendor/designos/` contains the generated Blade components and registry.

Build the stylesheet, then start Laravel:

```sh
pnpm --filter laravel-tailwind-example build
php artisan serve
```

Open `http://127.0.0.1:8000/`, `/features`, or `/pricing`. The app uses its own copied page, design, and Blade artifacts and does not require a database. Run its test suite with `php artisan test` from this directory.

## Updating generated Blade components

The Blade compiler belongs to the authoring workflow, not this Laravel app. When a component definition or manifest changes in the authoring project:

1. Update the component source or manifest in the authoring app.
2. Run the Blade compiler from the Tailwind example workspace:

   ```sh
   pnpm --filter tailwind-designos compile:blade
   ```

3. Manually copy the compiler output from `apps/tailwind-designos/node_modules/@designos/tailwind-kit/dist/designos/blade/` into this app's `resources/views/vendor/designos/` directory, preserving the complete directory structure. Also copy `apps/tailwind-designos/node_modules/@designos/tailwind-kit/src/tailwind-runtime.generated.css` to `resources/views/vendor/designos/styles/designos.css`. The copy must include the generated `.blade.php` files, `styles/designos.css`, `components.json`, and `registry.json`. The CSS is static generated output; Laravel does not run Tailwind source scanning or the DesignOS compiler.
4. Run the Laravel tests and build independently:

   ```sh
   php artisan test
   pnpm --filter laravel-tailwind-example build
   ```

Do not edit generated Blade files directly. Do not add the authoring app as a Laravel dependency, and do not run the compiler from Laravel's build or application startup. The copied output is a manually versioned consumer artifact and should be refreshed whenever the shared `.lite.tsx` component sources or manifests change.

## Updating page and design data

Page content and global design settings are separate consumer inputs. Update or export them independently, then copy the resulting files into `resources/data/`:

- copy the page collection to `resources/data/northstar-pages.json`;
- copy the versioned design document to `resources/data/northstar-design.json`.

Both documents must use the same `siteId`. The Laravel app validates the design schema, loads both files independently, and passes the selected page document and design document independently to `BladePageRenderer`. There is no Laravel-side synchronization script and no combined `site.json` renderer input.

## Architecture and boundaries

`@designos/compiler-blade` generates Laravel-native `.blade.php` components from the shared `.lite.tsx` source subset and reports parity warnings for client-only behavior. `designos/renderer-blade` traverses a decoded DesignOS `PageDocument` using the manually copied generated registry. Each view receives the node, props, rendered default children, rendered named slots, parent ID, and slot name. It resolves legacy `children` into a single declared slot using the same rule as the shared renderer contract when the manifest says the component cannot have children.

The Laravel app owns site routing, its bundled page/design JSON artifacts, theme-to-CSS-variable conversion, and its Blade block templates. Theme values are validated before they become CSS. Blade templates print JSON text with normal escaped `{{ }}` output; only HTML returned by mapped, host-owned child templates is emitted as raw markup. The sample FAQ uses native `<details>` elements, and testimonials render as static cards because Blade does not inherit React state.

The React and Vue examples are separate consumer applications as well. Each receives its own manually copied compiler output and runtime data. Changes made in an authoring app do not automatically publish to any consumer example.
