// astro.config.mjs — sitio de contenido muy navegado
export default defineConfig({
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
