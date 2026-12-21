// vite.config.ts: incluir una dependencia en el pre-bundling
export default defineConfig({
  optimizeDeps: { include: ["libreria-cjs-problematica"] },
});
