// vite.config.ts: afinar que se pre-empaqueta y que no
export default defineConfig({
  optimizeDeps: {
    include: ["cjs-profundo"],   // forzar el pre-empaquetado de esta
    exclude: ["ya-es-esm"],      // dejar que esta se sirva sin tocar
  },
});
