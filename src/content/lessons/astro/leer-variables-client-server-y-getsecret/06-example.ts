// astro.config.mjs
export default defineConfig({
  env: {
    schema: { /* ... */ },
    validateSecrets: true, // valida tambien los secretos en el build
  },
});
