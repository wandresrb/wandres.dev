// astro.config.mjs — catalogo con muchos enlaces poco probables
export default defineConfig({
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'tap',
  },
});
