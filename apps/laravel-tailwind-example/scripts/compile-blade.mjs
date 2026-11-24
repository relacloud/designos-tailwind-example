import { readFile, rm, writeFile, mkdir, cp } from "node:fs/promises";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = resolve(appRoot, "../tailwind-designos");
const sourceConfigPath = resolve(sourceRoot, "designos.project.json");
const generatedConfigPath = resolve(sourceRoot, ".designos.blade.project.json");
const generatedRoot = resolve(sourceRoot, "dist/designos/blade");
const viewRoot = resolve(appRoot, "resources/views/vendor/designos");
const sourceProject = JSON.parse(await readFile(sourceConfigPath, "utf8"));

const bladeProject = {
  ...sourceProject,
  components: sourceProject.components.map((component) => ({
    ...component,
    outputDirectory: "components",
  })),
};

await writeFile(generatedConfigPath, `${JSON.stringify(bladeProject, null, 2)}\n`);
await rm(generatedRoot, { recursive: true, force: true });
await rm(viewRoot, { recursive: true, force: true });

try {
  await new Promise((resolvePromise, reject) => {
    const child = spawn("pnpm", [
      "exec",
      "designos",
      "compile",
      "--target",
      "blade",
      "--project-root",
      sourceRoot,
      "--config",
      generatedConfigPath,
      "--out-dir",
      "dist/designos/blade",
    ], { cwd: appRoot, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code) => code === 0 ? resolvePromise() : reject(new Error(`Blade compiler exited with code ${code}`)));
  });

  await mkdir(viewRoot, { recursive: true });
  await cp(resolve(generatedRoot, "components"), resolve(viewRoot, "components"), { recursive: true });
  await cp(resolve(generatedRoot, "components.json"), resolve(viewRoot, "components.json"));
  await cp(resolve(generatedRoot, "registry.json"), resolve(viewRoot, "registry.json"));
  console.log(`Generated Blade views at ${viewRoot}`);
} finally {
  await rm(generatedConfigPath, { force: true });
}
