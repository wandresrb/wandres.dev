// @ts-check
import { defineConfig, passthroughImageService } from "astro/config";

import solidJs from "@astrojs/solid-js";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import {
  codeHighlight,
  saveCodeHighlightCache,
} from "./src/ui/code/code-highlight.mjs";
import { inlineScriptHashes } from "./csp-hashes.mjs";
import tailwindcss from "@tailwindcss/vite";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  site: "https://wandres.dev",
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
  output: "static",
  adapter: cloudflare({
    prerenderEnvironment: "node",
    imageService: "passthrough",
  }),
  session: false,
  server: { port: Number(process.env.PORT) || 4321 },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self' data: blob: https://avatars.githubusercontent.com https://gitlab.com",
        "font-src 'self' data:",
        "frame-src https://challenges.cloudflare.com",
        "connect-src 'self' wss://wandres.dev https://challenges.cloudflare.com https://cloudflareinsights.com",
      ],
      scriptDirective: {
        resources: [
          "'self'",
          "https://challenges.cloudflare.com",
          "https://static.cloudflareinsights.com",
        ],
        hashes: inlineScriptHashes,
      },
      styleDirective: {
        resources: ["'self'"],
      },
    },
  },
  image: { service: passthroughImageService() },
  integrations: [
    {
      name: "wandres:code-highlight-cache",
      hooks: { "astro:build:done": saveCodeHighlightCache },
    },
    solidJs({
      include: [
        /\/src\/[^?]*\.tsx(?:\?.*)?$/,
        /(?:^|\/)@lucide\/solid\/dist\/source\/.*\.jsx(?:\?.*)?$/,
      ],
      exclude: [/\/node_modules\/[^?]*\.tsx/],
    }),
    mdx({ optimize: { ignoreElementNames: ["table"] } }),
    sitemap({
      filter: (page) =>
        !["/sign-in", "/progress", "/review", "/practice", "/404"].some(
          (path) => new URL(page).pathname.startsWith(path),
        ),
    }),
  ],

  markdown: {
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [codeHighlight] }),
  },

  vite: {
    plugins: [tailwindcss()],
    ssr: {
      noExternal: ["@lucide/solid"],
    },
  },
});
