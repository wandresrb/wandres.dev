export default defineConfig({
  server: {
    routeRules: {
      "/": { prerender: true },              // landing: estatica en build
      "/blog/**": { prerender: true },       // articulos: estaticos
      "/producto/**": { swr: 3600 },         // cacheado, revalida en segundo plano
      "/reporte/**": { isr: true },          // se genera al primer acceso y persiste
      "/app/**": { ssr: true },              // panel dinamico por peticion
    },
  },
});
