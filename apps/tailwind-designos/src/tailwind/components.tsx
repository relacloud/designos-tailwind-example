import type { ComponentType, ReactNode } from "react";
import generatedComponents from "../../dist/designos/react/components";
const sourceComponents = generatedComponents as Record<string, ComponentType<any>>;
export const Page = sourceComponents.Page as ComponentType<{ children?: ReactNode }>;
export const tailwindComponents: Record<string, ComponentType<any>> = sourceComponents;
