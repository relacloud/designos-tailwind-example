# DesignOS Tailwind Examples

A demo monorepo for exploring DesignOS with Tailwind CSS. It includes a visual editor and standalone React, Vue, and Laravel examples.

[Open the live editor](https://relacloud.github.io/designos-tailwind-example/) · [Tailwind Component Kit](https://github.com/relacloud/tailwind-component-kit)

![DesignOS Tailwind editor with the Tailwind starter page open](docs/images/tailwind-designos-editor.webp)

## Run an app

Each app runs independently; you do not need to start the other apps. The JavaScript apps require Node.js 22 and pnpm 9.15.5. From the repository root, install the workspace dependencies once:

```bash
pnpm install
```

Then start the app you want to try, from the repository root. The dev server prints the local URL.

### Tailwind DesignOS editor

React and Vite visual editor for the Tailwind starter site:

```bash
pnpm --filter tailwind-designos dev
```

### React example

Standalone React renderer example:

```bash
pnpm --filter react-tailwind-example dev
```

### Vue example

Standalone Vue renderer example:

```bash
pnpm --filter vue-tailwind-example dev
```

### Laravel and Blade example

This app also requires PHP 8.3 or newer and Composer. After running `pnpm install` from the repository root, initialize Laravel and build its stylesheet:

```bash
cd apps/laravel-tailwind-example
composer install
cp .env.example .env
php artisan key:generate
cd ../..
pnpm --filter laravel-tailwind-example build
cd apps/laravel-tailwind-example
php artisan serve
```

Open `http://127.0.0.1:8000/`; the Laravel example also serves `/features` and `/pricing`.

## Shared components

The examples use Tailwind components from the separately maintained [Tailwind Component Kit](https://github.com/relacloud/tailwind-component-kit). See each app's README for build, test, and artifact-refresh instructions: [editor](apps/tailwind-designos/README.md), [React](apps/react-tailwind-example/README.md), [Vue](apps/vue-tailwind-example/README.md), and [Laravel](apps/laravel-tailwind-example/README.md).
