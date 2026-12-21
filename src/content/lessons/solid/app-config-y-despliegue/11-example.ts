export default defineConfig({
  vite({ router }) {
    // router puede ser client, server o server-function
    return {
      resolve: { alias: { "~": "/src" } },
    };
  },
});
