// una SPA puede congelar rutas concretas a HTML en el build
export default defineConfig({
  ssr: false,
  server: { prerender: { routes: ["/", "/precios"] } },
});
