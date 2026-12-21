import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,          // opciones de la mitad de desarrollo
  },
  build: {
    outDir: "dist",      // opciones de la mitad de produccion
    sourcemap: true,     // mapas para depurar el bundle minificado
  },
});
