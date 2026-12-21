// vite.config.ts — forma objeto: nombre de chunk -> modulos
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom"],
          "vendor-charts": ["d3", "visx"],
        },
      },
    },
  },
});
