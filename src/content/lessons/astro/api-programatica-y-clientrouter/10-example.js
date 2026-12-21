// astro.config.mjs — mantener el ClientRouter pero precargar solo lo marcado
export default defineConfig({
  prefetch: {
    prefetchAll: false,
  },
});
