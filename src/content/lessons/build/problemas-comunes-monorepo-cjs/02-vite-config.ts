export default defineConfig({
  optimizeDeps: {
    // Fuerza el pre-bundling de un paquete enlazado no-ESM
    include: ["@acme/ui", "@acme/ui > alguna-dep-cjs"],
  },
});
