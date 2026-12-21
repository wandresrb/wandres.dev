import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  server: {
    // el mismo codigo, otro destino: Cloudflare como modulo Worker
    preset: "cloudflare-module",
  },
});
