export default defineConfig({
  optimizeDeps: {
    // Los ajustes de bajo nivel del bundler de deps:
    // bajo Rolldown se llaman rollupOptions (antes: esbuildOptions)
    rollupOptions: {
      // resolver extensiones raras, definir globals, etc.
    },
  },
});
