// astro.config.mjs — suelo conservador, lujo puntual
export default defineConfig({
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'tap',
  },
});
