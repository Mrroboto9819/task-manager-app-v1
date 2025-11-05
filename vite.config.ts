import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import electron from "vite-plugin-electron/simple";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import tailwind from "@tailwindcss/vite";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const r = (p: string) => resolve(__dirname, p); // resolve from project root

export default defineConfig({
  // make Vite serve / build from the renderer folder
  root: r("src/renderer"),
  build: {
    outDir: r("dist/renderer"),
    emptyOutDir: true,
  },
  plugins: [
    vue(),
    tailwind(),
    electron({
      main: {
        // absolute paths so they still work when root ≠ project root
        entry: r("src/main/index.ts"),
        vite: {
          build: {
            outDir: r("dist/main"),
            emptyOutDir: true,
          },
        },
        onstart({ startup }) {
          startup();
        },
      },
      preload: {
        input: { index: r("src/preload/index.ts") },
        vite: {
          build: {
            outDir: r("dist/preload"),
            emptyOutDir: true,
          },
        },
      },
      renderer: {},
    }),
  ],
  resolve: {
    alias: {
      "@": r("src"), // <-- so "@/renderer/..." works
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
