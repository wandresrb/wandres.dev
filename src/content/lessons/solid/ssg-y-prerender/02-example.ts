// app.config.ts
import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  server: {
    prerender: {
      routes: ["/", "/precios", "/blog"],
      crawlLinks: true, // sigue los enlaces para descubrir mas rutas
    },
  },
});
