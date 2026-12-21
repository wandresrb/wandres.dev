import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // Numero: umbral global en bytes (por defecto 4096)
    assetsInlineLimit: 4096,
  },
});
