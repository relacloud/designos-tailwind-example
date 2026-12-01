import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const cliPath = resolve(
  process.env.DESIGNOS_CLI_PATH ?? ".designos-validator/packages/compiler-cli/dist/cli.js",
);

if (!existsSync(cliPath)) {
  console.error(
    "A DesignOS CLI with version-two kit validation is required. Set DESIGNOS_CLI_PATH to its built cli.js file.",
  );
  process.exit(1);
}

const result = spawnSync(
  process.execPath,
  [cliPath, "kit", "validate", "--root", "apps/tailwind-designos/node_modules/@designos/tailwind-kit"],
  { stdio: "inherit" },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
