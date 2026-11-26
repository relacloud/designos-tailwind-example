import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRootReal = realpathSync(repoRoot);
const kitRoot = resolve(repoRoot, "packages/tailwind-kit");
const kitRootReal = realpathSync(kitRoot);
const errors = [];

function fail(message) {
  errors.push(message);
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`${label}: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

function isWithin(root, candidate) {
  const pathFromRoot = relative(root, candidate);
  return (
    pathFromRoot === "" ||
    (pathFromRoot !== ".." &&
      !pathFromRoot.startsWith(`..${sep}`) &&
      !isAbsolute(pathFromRoot))
  );
}

function resolvePackageFile(value, base, label) {
  if (typeof value !== "string" || value.length === 0) {
    fail(`${label} must be a non-empty relative path`);
    return null;
  }
  if (
    value.includes("\\") ||
    value.startsWith("/") ||
    /^[A-Za-z]:/.test(value) ||
    value
      .split("/")
      .some((part) => part === "" || part === "." || part === "..")
  ) {
    fail(
      `${label} is not a normalized, traversal-free relative path: ${value}`,
    );
    return null;
  }

  const candidate = resolve(base, value);
  if (!isWithin(kitRoot, candidate) || !existsSync(candidate)) {
    fail(
      `${label} does not resolve to an existing path inside the kit: ${value}`,
    );
    return null;
  }

  const candidateReal = realpathSync(candidate);
  if (!isWithin(kitRootReal, candidateReal)) {
    fail(`${label} resolves outside the kit through a symlink: ${value}`);
    return null;
  }
  return candidateReal;
}

function assertRelativeOutputPath(value, label) {
  if (value === undefined) return;
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.includes("\\") ||
    value.startsWith("/") ||
    /^[A-Za-z]:/.test(value) ||
    value
      .split("/")
      .some((part) => part === "" || part === "." || part === "..")
  ) {
    fail(`${label} must be a normalized, traversal-free relative path`);
  }
}

const kitPath = resolve(kitRoot, "designos.kit.json");
const packagePath = resolve(kitRoot, "package.json");
const kit = readJson(kitPath, "designos.kit.json");
const packageJson = readJson(packagePath, "package.json");

if (!kit || !packageJson) {
  console.error(errors.join("\n"));
  process.exit(1);
}

if (kit.schemaVersion !== "1")
  fail(
    `Unsupported kit schemaVersion ${JSON.stringify(kit.schemaVersion)}; expected "1"`,
  );
if (kit.id !== packageJson.name)
  fail(
    `Kit id ${JSON.stringify(kit.id)} must match package.json name ${JSON.stringify(packageJson.name)}`,
  );
if (kit.version !== packageJson.version)
  fail(
    `Kit version ${JSON.stringify(kit.version)} must match package.json version ${JSON.stringify(packageJson.version)}`,
  );
if (
  !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(
    kit.version ?? "",
  )
) {
  fail(`Kit version ${JSON.stringify(kit.version)} must be SemVer`);
}
if (!kit.designos || typeof kit.designos.kit !== "string")
  fail("designos.kit must declare a kit-contract SemVer range");

const compilerProjectPath = resolvePackageFile(
  kit.compilerProject,
  kitRoot,
  "compilerProject",
);
let project = null;
let compilerRoot = null;
if (compilerProjectPath) {
  project = readJson(compilerProjectPath, "compilerProject");
  compilerRoot = dirname(compilerProjectPath);
  if (!project || project.schemaVersion !== "2")
    fail(
      'The referenced compiler project must use source-project schemaVersion "2"',
    );
  if (!Array.isArray(project?.components))
    fail("The compiler project must contain a components array");
}

function validateCompilerResources(entries, compilerBase, label) {
  if (entries === undefined) return;
  if (!Array.isArray(entries)) {
    fail(`${label} must be an array`);
    return;
  }
  entries.forEach((resource, index) => {
    const sourceLabel = `${label}[${index}].source`;
    if (!resource || typeof resource !== "object") {
      fail(`${label}[${index}] must be an object`);
      return;
    }
    resolvePackageFile(resource.source, compilerBase, sourceLabel);
    assertRelativeOutputPath(
      resource.outputPath,
      `${label}[${index}].outputPath`,
    );
  });
}

if (project && compilerRoot) {
  validateCompilerResources(
    project.styles,
    compilerRoot,
    "compilerProject.styles",
  );
  validateCompilerResources(
    project.assets,
    compilerRoot,
    "compilerProject.assets",
  );

  if (!Array.isArray(kit.components) || kit.components.length === 0) {
    fail("The kit manifest must contain a non-empty components array");
  } else if (Array.isArray(project.components)) {
    const inventoryTypes = new Set();
    const compilerTypes = new Set();

    for (const [index, component] of kit.components.entries()) {
      const label = `components[${index}]`;
      if (!component || typeof component !== "object") {
        fail(`${label} must be an object`);
        continue;
      }
      if (typeof component.type !== "string" || component.type.length === 0)
        fail(`${label}.type must be a non-empty string`);
      else if (inventoryTypes.has(component.type))
        fail(`Duplicate kit component type ${JSON.stringify(component.type)}`);
      else inventoryTypes.add(component.type);

      if (
        typeof component.exportName !== "string" ||
        !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(component.exportName)
      ) {
        fail(`${label}.exportName must be a valid JavaScript identifier`);
      }
      const source = resolvePackageFile(
        component.source,
        kitRoot,
        `${label}.source`,
      );
      const manifest = resolvePackageFile(
        component.manifest,
        kitRoot,
        `${label}.manifest`,
      );
      if (source && !component.source.endsWith(".lite.tsx"))
        fail(`${label}.source must reference a .lite.tsx canonical source`);

      let componentManifest = null;
      if (manifest) componentManifest = readJson(manifest, `${label}.manifest`);
      if (componentManifest && componentManifest.type !== component.type) {
        fail(
          `${label}.type does not match the referenced component manifest type`,
        );
      }

      const match = project.components.find((entry) => {
        if (!entry || typeof entry !== "object") return false;
        const projectSource = resolvePackageFile(
          entry.source,
          compilerRoot,
          `${label} compiler source`,
        );
        const projectManifest = resolvePackageFile(
          entry.manifest,
          compilerRoot,
          `${label} compiler manifest`,
        );
        return (
          projectSource === source &&
          projectManifest === manifest &&
          entry.exportName === component.exportName
        );
      });
      if (!match)
        fail(
          `${label} does not match a compiler-project component by resolved source, manifest, and exportName`,
        );
    }

    for (const [index, entry] of project.components.entries()) {
      const label = `compilerProject.components[${index}]`;
      if (!entry || typeof entry !== "object") {
        fail(`${label} must be an object`);
        continue;
      }
      const source = resolvePackageFile(
        entry.source,
        compilerRoot,
        `${label}.source`,
      );
      const manifest = resolvePackageFile(
        entry.manifest,
        compilerRoot,
        `${label}.manifest`,
      );
      if (source && !entry.source.endsWith(".lite.tsx"))
        fail(`${label}.source must reference a .lite.tsx canonical source`);
      const componentManifest = manifest
        ? readJson(manifest, `${label}.manifest`)
        : null;
      const type = componentManifest?.type;
      if (typeof type !== "string" || type.length === 0)
        fail(`${label}.manifest must declare a non-empty component type`);
      else if (compilerTypes.has(type))
        fail(`Duplicate compiler component type ${JSON.stringify(type)}`);
      else compilerTypes.add(type);

      validateCompilerResources(entry.styles, compilerRoot, `${label}.styles`);
      validateCompilerResources(entry.assets, compilerRoot, `${label}.assets`);
    }

    if (
      inventoryTypes.size !== compilerTypes.size ||
      [...inventoryTypes].some((type) => !compilerTypes.has(type))
    ) {
      fail(
        "The kit component inventory and compiler project must contain the same component types",
      );
    }
  }
}

if (kit.editor && typeof kit.editor === "object") {
  if (kit.editor.catalog)
    resolvePackageFile(kit.editor.catalog, kitRoot, "editor.catalog");
  if (kit.editor.previews && typeof kit.editor.previews === "object") {
    for (const [type, path] of Object.entries(kit.editor.previews)) {
      resolvePackageFile(
        path,
        kitRoot,
        `editor.previews[${JSON.stringify(type)}]`,
      );
      if (!kit.components.some((component) => component.type === type))
        fail(
          `Editor preview ${JSON.stringify(type)} has no matching kit component`,
        );
    }
  }
}

if (errors.length > 0) {
  console.error(
    `Component kit validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`,
  );
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Component kit valid: ${kit.id}@${kit.version} (${kit.components.length} components)`,
  );
}
