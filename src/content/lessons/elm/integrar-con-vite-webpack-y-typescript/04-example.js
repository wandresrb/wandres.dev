export default defineConfig({
  plugins: [ elm({ debug: true, optimize: false }) ],
  server: {
    watch: { ignored: ["!**/src/**/*.elm", "**/elm-stuff/**"] },
  },
});
