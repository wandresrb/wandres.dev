export default defineConfig({
  build: {
    lib: { entry: "src/index.ts", name: "MiLib", formats: ["es", "umd"] },
    rollupOptions: {
      external: ["react", "react-dom"],
      output: { globals: { react: "React", "react-dom": "ReactDOM" } },
    },
  },
});
