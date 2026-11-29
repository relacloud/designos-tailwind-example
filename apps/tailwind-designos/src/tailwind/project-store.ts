import { cloneNode, createPage, validatePage } from "@designos/core";
import type { PageDocument } from "@designos/core";
import type { ThemeConfig } from "@designos/tailwind-kit/registry";
import { defaultTheme } from "./theme-presets";

export const PROJECTS_STORAGE_KEY = "tailwind-designos:projects:v2";
export const PROJECT_DESIGNS_STORAGE_KEY = "tailwind-designos:project-designs:v1";
const LEGACY_DRAFT_KEY = "designos-page";
const LEGACY_DESIGN_KEY = "tailwind-designos:site-design";
const PROJECT_COLLECTION_VERSION = 2;
const PROJECT_DESIGNS_VERSION = 1;
const THEME_COLOR_KEYS = ["bg0", "bg1", "bg2", "bg3", "bg4", "bg5", "text0", "text1", "text2", "text3", "accent", "accentDim", "borderDefault", "borderSubtle", "borderHover"] as const;
const THEME_FONT_KEYS = ["fontSans", "fontDisplay", "fontMono"] as const;

export type ProjectStatus = "draft" | "published";

export interface TailwindProjectPage {
  id: string;
  name: string;
  path: string;
  document: PageDocument;
  /** Last local page-snapshot revision; it is not a deployment revision. */
  snapshotRevision?: string;
}

export interface ProjectPageTemplate {
  name: string;
  path: string;
  document: PageDocument;
}

export interface TailwindProject {
  id: string;
  siteId: string;
  name: string;
  status: ProjectStatus;
  updatedAt: string;
  activePageId: string;
  pages: TailwindProjectPage[];
  theme: ThemeConfig;
  designRevision?: string;
  settings: Record<string, unknown>;
  deployment?: { url?: string; deploymentId?: string; deployedAt?: string };
}

type PersistedProject = Omit<TailwindProject, "theme" | "designRevision">;
interface PersistedProjectDesign {
  projectId: string;
  siteId: string;
  theme: ThemeConfig;
  revision?: string;
}

export interface ProjectStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface ProjectLoadResult {
  projects: TailwindProject[];
  persistenceAvailable: boolean;
  warning?: string;
}

function newId(prefix: string): string {
  const token = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${token}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPageDocument(value: unknown): value is PageDocument {
  try {
    return validatePage(value).valid;
  } catch {
    return false;
  }
}

function normalizeTheme(value: unknown, fallback: ThemeConfig = defaultTheme): ThemeConfig {
  const source = isRecord(value) ? value : {};
  const result = { ...fallback };
  for (const key of THEME_COLOR_KEYS) {
    const color = source[key];
    if (typeof color === "string" && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) result[key] = color;
  }
  for (const key of THEME_FONT_KEYS) {
    const font = source[key];
    if (typeof font === "string" && /^[A-Za-z0-9 _-]{1,64}$/.test(font)) result[key] = font;
  }
  for (const key of ["radius", "radiusLg"] as const) {
    const radius = source[key];
    if (typeof radius === "number" && Number.isFinite(radius)) result[key] = Math.max(0, Math.min(48, radius));
  }
  return result;
}

function isProjectPage(value: unknown): value is TailwindProjectPage {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.name === "string" && typeof value.path === "string" && isPageDocument(value.document);
}

function isProject(value: unknown): value is TailwindProject {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.siteId === "string" && typeof value.name === "string" &&
    (value.status === "draft" || value.status === "published") && typeof value.updatedAt === "string" &&
    typeof value.activePageId === "string" && Array.isArray(value.pages) && value.pages.length > 0 && value.pages.every(isProjectPage) &&
    isRecord(value.theme) && isRecord(value.settings);
}

function isPersistedProject(value: unknown): value is PersistedProject {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.siteId === "string" && typeof value.name === "string" &&
    (value.status === "draft" || value.status === "published") && typeof value.updatedAt === "string" &&
    typeof value.activePageId === "string" && Array.isArray(value.pages) && value.pages.length > 0 && value.pages.every(isProjectPage) &&
    isRecord(value.settings);
}

function isPersistedProjectDesign(value: unknown): value is PersistedProjectDesign {
  if (!isRecord(value)) return false;
  return typeof value.projectId === "string" && typeof value.siteId === "string" && isRecord(value.theme);
}

function readLegacyTheme(storage: ProjectStorageLike, fallback: ThemeConfig): { theme: ThemeConfig; revision?: string } {
  try {
    const raw = storage.getItem(LEGACY_DESIGN_KEY);
    if (!raw) return { theme: fallback };
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved)) return { theme: fallback };
    return { theme: normalizeTheme(saved.theme, fallback), revision: typeof saved.revision === "string" ? saved.revision : undefined };
  } catch {
    return { theme: fallback };
  }
}

function readLegacyDraft(storage: ProjectStorageLike, fallback: PageDocument): PageDocument {
  try {
    const raw = storage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) return structuredClone(fallback);
    const parsed: unknown = JSON.parse(raw);
    return isPageDocument(parsed) ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function createInitialProject(
  storage: ProjectStorageLike | null,
  starter: PageDocument,
  theme: ThemeConfig,
  starterPages?: readonly ProjectPageTemplate[],
): TailwindProject {
  const legacyTheme = storage ? readLegacyTheme(storage, theme) : { theme };
  const document = storage ? readLegacyDraft(storage, starter) : structuredClone(starter);
  const now = new Date().toISOString();
  const templates = starterPages?.length ? starterPages : [{ name: document.meta.title || "Home", path: "/", document }];
  const pages: TailwindProjectPage[] = templates.map((template, index) => ({
    id: index === 0 ? "tailwind-starter" : `tailwind-starter-${template.name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || index}`,
    name: template.name,
    path: template.path,
    document: index === 0 ? document : withFreshPageIds(template.document, template.document.meta.title || template.name),
  }));
  const page = pages[0]!;
  return {
    id: "project-tailwind-starter",
    siteId: "tailwind-main-site",
    name: "Tailwind Starter",
    status: "draft",
    updatedAt: now,
    activePageId: page.id,
    pages,
    theme: legacyTheme.theme,
    designRevision: legacyTheme.revision,
    settings: {},
  };
}

export function loadProjectCollection(
  storage: ProjectStorageLike | null,
  starter: PageDocument,
  theme: ThemeConfig = defaultTheme,
  starterPages?: readonly ProjectPageTemplate[],
): ProjectLoadResult {
  const initial = createInitialProject(storage, starter, theme, starterPages);
  if (!storage) {
    return { projects: [initial], persistenceAvailable: false, warning: "Browser storage is unavailable. Changes will remain in memory for this session." };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(PROJECTS_STORAGE_KEY);
  } catch {
    return { projects: [initial], persistenceAvailable: false, warning: "Tailwind could not read browser storage. Existing data was left untouched; changes will remain in memory." };
  }

  if (raw !== null) {
    try {
      const collection: unknown = JSON.parse(raw);
      if (isRecord(collection) && collection.version === PROJECT_COLLECTION_VERSION && Array.isArray(collection.projects) && collection.projects.every(isPersistedProject)) {
        const designsRaw = storage.getItem(PROJECT_DESIGNS_STORAGE_KEY);
        const designsParsed: unknown = designsRaw ? JSON.parse(designsRaw) : undefined;
        const designs = isRecord(designsParsed) && designsParsed.version === PROJECT_DESIGNS_VERSION && Array.isArray(designsParsed.designs) && designsParsed.designs.every(isPersistedProjectDesign)
          ? new Map(designsParsed.designs.map((design) => [design.projectId, design]))
          : new Map<string, PersistedProjectDesign>();
        return {
          projects: collection.projects.map((project) => {
            const design = designs.get(project.id);
            return { ...project, theme: normalizeTheme(design?.theme), designRevision: design?.revision };
          }),
          persistenceAvailable: true,
        };
      }
      if (isRecord(collection) && collection.version === 1 && Array.isArray(collection.projects) && collection.projects.every(isProject)) {
        const migrated = collection.projects.map((project) => ({ ...project, theme: normalizeTheme(project.theme) }));
        return { projects: migrated, persistenceAvailable: saveProjectCollection(storage, migrated) };
      }
    } catch {
      // Preserve malformed storage; the dashboard remains usable in memory below.
    }
    return { projects: [initial], persistenceAvailable: false, warning: "Saved Tailwind projects could not be validated. The original data is preserved; changes will remain in memory until it is recovered." };
  }

  try {
    storage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify({ version: PROJECT_COLLECTION_VERSION, projects: [stripProjectDesign(initial)] }));
    storage.setItem(PROJECT_DESIGNS_STORAGE_KEY, JSON.stringify({ version: PROJECT_DESIGNS_VERSION, designs: [projectDesign(initial)] }));
    return { projects: [initial], persistenceAvailable: true };
  } catch {
    return { projects: [initial], persistenceAvailable: false, warning: "Tailwind could not save to browser storage. Changes will remain in memory for this session." };
  }
}

export function saveProjectCollection(storage: ProjectStorageLike | null, projects: TailwindProject[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify({ version: PROJECT_COLLECTION_VERSION, projects: projects.map(stripProjectDesign) }));
    return saveProjectDesignCollection(storage, projects);
  } catch {
    return false;
  }
}

export function saveProjectDesignCollection(storage: ProjectStorageLike | null, projects: TailwindProject[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROJECT_DESIGNS_STORAGE_KEY, JSON.stringify({ version: PROJECT_DESIGNS_VERSION, designs: projects.map(projectDesign) }));
    return true;
  } catch {
    return false;
  }
}

function stripProjectDesign(project: TailwindProject): PersistedProject {
  const { theme: _theme, designRevision: _revision, ...pageProject } = project;
  return pageProject;
}

function projectDesign(project: TailwindProject): PersistedProjectDesign {
  return { projectId: project.id, siteId: project.siteId, theme: normalizeTheme(project.theme), revision: project.designRevision };
}

function withFreshPageIds(document: PageDocument, title?: string): PageDocument {
  const meta = { ...document.meta };
  if (title !== undefined) meta.title = title;
  return { ...structuredClone(document), meta, root: cloneNode(document.root) };
}

function uniquePageName(pages: TailwindProjectPage[], proposed: string): string {
  const used = new Set(pages.map((page) => page.name.toLocaleLowerCase()));
  if (!used.has(proposed.toLocaleLowerCase())) return proposed;
  let suffix = 2;
  while (used.has(`${proposed} ${suffix}`.toLocaleLowerCase())) suffix += 1;
  return `${proposed} ${suffix}`;
}

function uniquePagePath(pages: TailwindProjectPage[], name: string): string {
  const slug = name.toLocaleLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page";
  const used = new Set(pages.map((page) => page.path.toLocaleLowerCase()));
  let candidate = `/${slug}`;
  let suffix = 2;
  while (used.has(candidate.toLocaleLowerCase())) candidate = `/${slug}-${suffix++}`;
  return candidate;
}

function makeProject(name: string, sourceDocument: PageDocument, theme: ThemeConfig): TailwindProject {
  const id = newId("project");
  const pageId = newId("page");
  const document = withFreshPageIds(sourceDocument, name);
  const page: TailwindProjectPage = { id: pageId, name: "Home", path: "/", document };
  return {
    id,
    siteId: newId("site"),
    name,
    status: "draft",
    updatedAt: new Date().toISOString(),
    activePageId: pageId,
    pages: [page],
    theme: normalizeTheme(theme),
    settings: {},
  };
}

export function createBlankProject(name = "Untitled Site", theme: ThemeConfig = defaultTheme): TailwindProject {
  return makeProject(name, createPage("Home"), theme);
}

export function createTemplateProject(starter: PageDocument, theme: ThemeConfig = defaultTheme, name = "Tailwind Starter Template"): TailwindProject {
  return makeProject(name, starter, theme);
}

export function createMultiPageTemplateProject(
  templates: readonly ProjectPageTemplate[],
  theme: ThemeConfig = defaultTheme,
  name = "Tailwind Starter Template",
): TailwindProject {
  if (templates.length === 0) throw new Error("A multipage template must include at least one page.");
  const pages = templates.map((template) => ({
    id: newId("page"),
    name: template.name,
    path: template.path,
    document: withFreshPageIds(template.document, template.document.meta.title || template.name),
  }));
  return {
    id: newId("project"),
    siteId: newId("site"),
    name,
    status: "draft",
    updatedAt: new Date().toISOString(),
    activePageId: pages[0]!.id,
    pages,
    theme: normalizeTheme(theme),
    settings: {},
  };
}

export function duplicateProject(project: TailwindProject): TailwindProject {
  const id = newId("project");
  const pages = project.pages.map((page) => ({
    id: newId("page"),
    name: page.name,
    path: page.path,
    document: withFreshPageIds(page.document, page.document.meta.title || page.name),
  }));
  const activeIndex = Math.max(0, project.pages.findIndex((page) => page.id === project.activePageId));
  return {
    id,
    siteId: newId("site"),
    name: `${project.name} copy`,
    status: "draft",
    updatedAt: new Date().toISOString(),
    activePageId: pages[activeIndex]?.id ?? pages[0]!.id,
    pages,
    theme: normalizeTheme(project.theme),
    settings: structuredClone(project.settings),
  };
}

export function createProjectPage(projects: TailwindProject[], projectId: string, name = "New Page"): TailwindProject[] {
  return projects.map((project) => {
    if (project.id !== projectId) return project;
    const pageName = uniquePageName(project.pages, name.trim() || "New Page");
    const page: TailwindProjectPage = {
      id: newId("page"),
      name: pageName,
      path: uniquePagePath(project.pages, pageName),
      document: createPage("Untitled Page"),
    };
    return { ...project, pages: [...project.pages, page], activePageId: page.id, updatedAt: new Date().toISOString() };
  });
}

export function duplicateProjectPage(projects: TailwindProject[], projectId: string, pageId: string): TailwindProject[] {
  return projects.map((project) => {
    if (project.id !== projectId) return project;
    const source = project.pages.find((page) => page.id === pageId);
    if (!source) return project;
    const name = uniquePageName(project.pages, `${source.name} copy`);
    const page: TailwindProjectPage = {
      id: newId("page"),
      name,
      path: uniquePagePath(project.pages, name),
      document: withFreshPageIds(source.document, source.document.meta.title),
    };
    return { ...project, pages: [...project.pages, page], activePageId: page.id, updatedAt: new Date().toISOString() };
  });
}

export function renameProjectPage(projects: TailwindProject[], projectId: string, pageId: string, name: string): TailwindProject[] {
  const proposedName = name.trim();
  if (!proposedName) return projects;
  return projects.map((project) => {
    if (project.id !== projectId || !project.pages.some((page) => page.id === pageId)) return project;
    const remainingPages = project.pages.filter((page) => page.id !== pageId);
    const nextName = uniquePageName(remainingPages, proposedName);
    return {
      ...project,
      updatedAt: new Date().toISOString(),
      pages: project.pages.map((page) => page.id === pageId ? { ...page, name: nextName } : page),
    };
  });
}

export function setActiveProjectPage(projects: TailwindProject[], projectId: string, pageId: string): TailwindProject[] {
  return projects.map((project) => project.id !== projectId || !project.pages.some((page) => page.id === pageId) ? project : {
    ...project,
    activePageId: pageId,
    updatedAt: new Date().toISOString(),
  });
}

export function deleteProjectPage(projects: TailwindProject[], projectId: string, pageId: string): TailwindProject[] {
  return projects.map((project) => {
    if (project.id !== projectId || project.pages.length <= 1 || !project.pages.some((page) => page.id === pageId)) return project;
    const pages = project.pages.filter((page) => page.id !== pageId);
    return {
      ...project,
      pages,
      activePageId: project.activePageId === pageId ? pages[0]!.id : project.activePageId,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function updateProjectPage(
  projects: TailwindProject[], projectId: string, pageId: string, document: PageDocument,
): TailwindProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    status: "draft",
    updatedAt: new Date().toISOString(),
    pages: project.pages.map((page) => page.id === pageId ? { ...page, document: structuredClone(document) } : page),
  });
}

export function updateProjectTheme(projects: TailwindProject[], projectId: string, theme: ThemeConfig, designRevision?: string): TailwindProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    status: "draft",
    updatedAt: new Date().toISOString(),
    theme: normalizeTheme(theme),
    designRevision,
  });
}

export function renameProject(projects: TailwindProject[], projectId: string, name: string): TailwindProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    name,
    updatedAt: new Date().toISOString(),
  });
}

export function getProjectDraftKey(projectId: string, pageId: string): string {
  return `tailwind-designos:draft:v1:${projectId}:${pageId}`;
}
