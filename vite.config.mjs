import { readFile } from "node:fs/promises";
import { defineConfig, normalizePath, transformWithOxc } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA as vitePwa } from "vite-plugin-pwa";

const jsxInJs = {
  name: "jsx-in-js",
  enforce: "pre",
  async load(id) {
    const [file] = id.split("?");
    if (!normalizePath(file).startsWith(`${normalizePath(process.cwd())}/src/`) || !file.endsWith(".js")) {
      return;
    }
    const source = await readFile(file, "utf8");
    const result = await transformWithOxc(source, file, {
      lang: "jsx",
      sourceType: "module",
      jsx: { runtime: "automatic" },
    });
    return { code: result.code, map: result.map };
  },
};

export default defineConfig({
  optimizeDeps: {
    rolldownOptions: { moduleTypes: { ".js": "jsx" } },
  },
  plugins: [
    jsxInJs,
    react({ refreshInclude: /\.jsx$/ }),
    vitePwa({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "service-worker.js",
      injectRegister: false,
      // Le manifeste réel est public/site.webmanifest (lié dans index.html) ;
      // on évite de générer un second manifest.webmanifest parasite.
      manifest: false,
      injectManifest: {
        globPatterns: ["**/*.{html,js,css,ico,json,webmanifest}", "img/*.svg", "img/placeholder.webp"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
    }),
  ],
});
