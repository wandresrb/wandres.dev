export default defineConfig({
  vite: {
    optimizeDeps: {
      include: ['libreria-con-imports-cjs-ocultos'],
      exclude: ['paquete-que-sirve-su-propio-esm'],
    },
  },
});
