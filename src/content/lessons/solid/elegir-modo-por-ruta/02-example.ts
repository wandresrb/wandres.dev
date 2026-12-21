// app.config.ts
import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  server: {
    routeRules: {
      "/": { prerender: true },          // landing estatica
      "/blog/**": { prerender: true },   // contenido estatico
      "/producto/**": { swr: 600 },      // publico, revalida cada 10 min
      "/buscar": { ssr: true },          // dinamico por peticion, con SEO
      "/app/**": { ssr: false },         // panel tras login: SPA
    },
  },
});
