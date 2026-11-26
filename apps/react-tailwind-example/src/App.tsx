import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import type { DesignDocument, PageDocument } from "@designos/core";
import { Render } from "@designos/renderer-react";
import { tailwindThemeVariables } from "../../shared-tailwind/tailwind-runtime";
import { reactComponents } from "./components";
import designJson from "./generated/tailwind/design.json";
import pagesJson from "./generated/tailwind/pages.json";

type RuntimePage = { id: string; name: string; path: string; document: PageDocument };
type RuntimePages = { siteId: string; name: string; pages: RuntimePage[] };
const design = designJson as DesignDocument;
const site = pagesJson as RuntimePages;

function normalizePath(path: string) {
  const normalized = `/${path.split("/").filter(Boolean).join("/")}`;
  return normalized === "/" ? normalized : normalized.replace(/\/$/, "");
}

export default function App() {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));
  const currentPage = site.pages.find((page) => normalizePath(page.path) === pathname) ?? site.pages[0]!;
  const themeStyle = tailwindThemeVariables(design) as CSSProperties;

  useEffect(() => {
    const handlePopState = () => setPathname(normalizePath(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    document.title = currentPage.document.meta.title || `${site.name} — ${currentPage.name}`;
  }, [currentPage]);

  const navigate = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const nextPath = normalizePath(path);
    if (nextPath === pathname) return;
    window.history.pushState(null, "", path);
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" style={themeStyle}>
      <header className="example-ribbon">
        <div>
          <strong className="example-ribbon-brand">{site.name}</strong>
          <span className="example-ribbon-title">React renderer</span>
        </div>
        <nav className="example-ribbon-pages" aria-label="Example site pages">
          {site.pages.map((page) => (
            <a
              key={page.id}
              href={page.path}
              aria-current={page.id === currentPage.id ? "page" : undefined}
              onClick={(event) => navigate(event, page.path)}
            >
              {page.name}
            </a>
          ))}
        </nav>
      </header>
      <main className="runtime-canvas">
        <Render page={currentPage.document} design={design} components={reactComponents} />
      </main>
    </div>
  );
}
