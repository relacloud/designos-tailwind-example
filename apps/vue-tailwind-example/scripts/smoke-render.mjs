import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { createServer } from "vite";

globalThis.window = {
  location: { pathname: "/" },
  addEventListener() {},
  removeEventListener() {},
};
globalThis.document = { title: "" };

const server = await createServer({
  configFile: "vite.config.ts",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const { default: App } = await server.ssrLoadModule("/src/App.vue");
  const html = await renderToString(createSSRApp(App));

  for (const expected of [
    "A calmer way to move work forward.",
    "Example site pages",
  ]) {
    if (!html.includes(expected)) {
      throw new Error(
        `Expected generated homepage content was not rendered: ${expected}`
      );
    }
  }

  console.log(
    "Vue generated homepage rendered successfully through @designos/renderer-vue."
  );
} finally {
  await server.close();
}
