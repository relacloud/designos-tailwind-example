import { spawnSync } from "node:child_process";
import { cp, copyFile, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourceApp = scriptDir;
const target = process.argv[2];

if (target !== "react" && target !== "vue") {
  console.error("Usage: node build-runtime-target.mjs <react|vue>");
  process.exit(2);
}

const compileArgs = [
  "exec",
  "designos",
  "compile",
  "--target",
  target,
  "--project-root",
  sourceApp,
  "--config",
  "designos.project.json",
];
const exampleApp = resolve(scriptDir, `../${target}-tailwind-example`);
const compile = spawnSync("pnpm", compileArgs, { cwd: exampleApp, stdio: "inherit" });
if (compile.status !== 0) process.exit(compile.status ?? 1);

const destination = resolve(exampleApp, `src/generated/tailwind/${target}`);
const generated = resolve(sourceApp, `dist/designos/${target}`);
await rm(destination, { recursive: true, force: true });
await mkdir(dirname(destination), { recursive: true });
await cp(generated, destination, { recursive: true });
await copyFile(
  resolve(sourceApp, "src/tailwind/multipage-site.json"),
  resolve(exampleApp, "src/generated/tailwind/site.json"),
);
console.log(`Copied Tailwind ${target} components and multipage site data into ${exampleApp}.`);
