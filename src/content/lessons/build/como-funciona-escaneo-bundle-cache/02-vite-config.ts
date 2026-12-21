export default defineConfig({
  optimizeDeps: {
    // Si tus entrypoints no son un index.html estandar,
    // se los indicas para que el escaneo los encuentre
    entries: ["src/main.ts", "src/pages/**/*.vue"],
  },
});
