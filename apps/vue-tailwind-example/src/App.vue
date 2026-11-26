<template>
  <div class="min-h-screen" :style="themeStyle">
    <header class="example-ribbon">
      <div>
        <strong class="example-ribbon-brand">{{ site.name }}</strong>
        <span class="example-ribbon-title">Vue renderer</span>
      </div>
      <nav class="example-ribbon-pages" aria-label="Example site pages">
        <a
          v-for="page in site.pages"
          :key="page.id"
          :href="page.path"
          :aria-current="page.id === currentPage.id ? 'page' : undefined"
          @click="navigate($event, page.path)"
        >
          {{ page.name }}
        </a>
      </nav>
    </header>
    <main class="runtime-canvas">
      <Render :page="currentPage.document" :design="design" :components="vueComponents" />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { DesignDocument, PageDocument } from "@designos/core";
import { Render } from "@designos/renderer-vue";
import { tailwindThemeVariables } from "../../shared-tailwind/tailwind-runtime";
import { vueComponents } from "./components";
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

const pathname = ref(normalizePath(window.location.pathname));
const currentPage = computed(() => site.pages.find((page) => normalizePath(page.path) === pathname.value) ?? site.pages[0]!);
const themeStyle = tailwindThemeVariables(design);

function navigate(event: MouseEvent, path: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.history.pushState(null, "", path);
  pathname.value = normalizePath(path);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handlePopState() {
  pathname.value = normalizePath(window.location.pathname);
}

function syncDocumentTitle() {
  document.title = currentPage.value.document.meta.title || `${site.name} — ${currentPage.value.name}`;
}

watch(currentPage, syncDocumentTitle, { immediate: true });
onMounted(() => window.addEventListener("popstate", handlePopState));
onUnmounted(() => window.removeEventListener("popstate", handlePopState));
</script>
