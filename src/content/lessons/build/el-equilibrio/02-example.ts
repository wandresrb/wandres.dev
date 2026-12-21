// vite.config: agrupar dependencias estables en un chunk de vendor cacheable
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
        },
      },
    },
  },
});
