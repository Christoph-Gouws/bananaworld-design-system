// Builds the render gallery (render-surfaces.mjs runs it). A static page: no server code, no network, no secret.
// `next/link` is swapped for the gallery's stand-in (next-link.tsx), because there is no Next router here.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import autoprefixer from "autoprefixer";
import tailwindcss from "tailwindcss";
import { defineConfig } from "vite";
import tailwindConfig from "./tailwind.config.mjs";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  base: "./",
  logLevel: "warn",
  plugins: [react()],
  resolve: { alias: { "next/link": join(here, "next-link.tsx") } },
  css: { postcss: { plugins: [tailwindcss(tailwindConfig), autoprefixer()] } },
  build: { outDir: join(here, "..", "..", "..", ".render-gallery"), emptyOutDir: true },
});
