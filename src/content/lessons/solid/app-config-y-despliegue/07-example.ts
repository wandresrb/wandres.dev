export default defineConfig({
  server: {
    prerender: {
      routes: ["/", "/sobre", "/blog"],
      crawlLinks: true,
    },
  },
});
