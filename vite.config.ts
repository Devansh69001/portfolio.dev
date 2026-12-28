import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  resolve: {
    alias: {
      "@shared": path.resolve(import.meta.dirname, "./src/shared"),
      "@client": path.resolve(import.meta.dirname, "./src/client"),
      "@worker": path.resolve(import.meta.dirname, "./src/worker"),
    },
  },
  build: {
    outDir: "dist/client",
    emptyOutDir: true,
  },
});
