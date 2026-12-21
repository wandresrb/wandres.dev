import { defineConfig } from "vite";

export default defineConfig({
  build: {
    cssCodeSplit: true, // por defecto: un .css por chunk asincrono
  },
});
