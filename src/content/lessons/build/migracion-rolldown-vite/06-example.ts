// vite.config.ts: fuerza a incluir una dependencia CommonJS
// en el pre-empaquetado si su interoperabilidad cambia
export default defineConfig({
  optimizeDeps: {
    include: ['una-lib-cjs'],
  },
})
