export default defineConfig({
  ssr: true,
  middleware: "./src/middleware.ts",
  server: { preset: "netlify" },
});
