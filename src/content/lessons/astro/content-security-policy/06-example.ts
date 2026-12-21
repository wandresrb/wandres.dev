export default defineConfig({
  experimental: {
    csp: {
      algorithm: 'SHA-512',
      directives: [
        "default-src 'self'",
        "img-src 'self' https://cdn.example.com",
      ],
      scriptDirective: {
        resources: ["'self'"],
        strictDynamic: true,
      },
    },
  },
});
