import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import generatedManifests from "../dist/designos/react/manifests.json";
export function createTailwindRegistry(): ComponentRegistry {
  const registry = new ComponentRegistry();
  for (const manifest of Object.values(generatedManifests as Record<string, ComponentManifest>)) registry.register(manifest);
  return registry;
}
const registry = createTailwindRegistry();
export default registry;
