// astro.config: prefetch de enlaces segun estrategia de intencion
export default defineConfig({
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover", // tambien viewport, tap o load
  },
});
