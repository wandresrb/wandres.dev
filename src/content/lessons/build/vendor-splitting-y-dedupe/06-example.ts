// vite.config.ts — colapsar singletons a una sola instancia
export default defineConfig({
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});
