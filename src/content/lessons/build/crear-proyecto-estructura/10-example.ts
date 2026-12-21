import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: { "@": "/src" },   // importa con @/... en vez de rutas largas
  },
});
