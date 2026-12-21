// vite.config.ts: los ajustes finos del bundle no cambian de nombre
export default defineConfig({
  build: {
    rollupOptions: {
      output: { manualChunks: { vendor: ["react", "react-dom"] } },
    },
  },
});
