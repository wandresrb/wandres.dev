// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import solidJs from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import {
  codeLanguageAlias,
  codeLanguages,
  codeTheme,
  markdownCodeTransformers,
} from "./src/ui/code/shiki.ts";

export default defineConfig({
  site: "https://wandres.dev",
  session: false,
  adapter: cloudflare({ prerenderEnvironment: "node" }),
  integrations: [solidJs(), mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      theme: codeTheme,
      langs: codeLanguages,
      langAlias: codeLanguageAlias,
      transformers: markdownCodeTransformers,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
