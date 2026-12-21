export default defineConfig({
  build: {
    target: "baseline-widely-available",
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: true,
    cssCodeSplit: true,
    minify: "esbuild",
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
        },
      },
    },
  },
})
