// esbuild expone la operacion de forma granular
export default defineConfig({
  esbuild: {
    minifyWhitespace: true,
    minifyIdentifiers: false,   // conserva los nombres legibles
    minifySyntax: true,
  },
});
