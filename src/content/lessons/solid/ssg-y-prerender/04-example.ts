export default defineConfig({
  server: {
    prerender: {
      // Enumera las variantes conocidas de la ruta dinamica.
      routes: ["/blog/introduccion", "/blog/reactividad", "/blog/streaming"],
      crawlLinks: true,
    },
  },
});
