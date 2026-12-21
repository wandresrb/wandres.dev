export default defineConfig({
  optimizeDeps: {
    exclude: [
      "paquete-del-workspace", // lo estas editando en vivo y quieres HMR
      "dep-esm-limpia",        // ya es ESM de pocos modulos, no gana nada
    ],
  },
});
