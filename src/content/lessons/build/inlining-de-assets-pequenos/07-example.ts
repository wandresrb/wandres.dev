export default defineConfig({
  build: {
    assetsInlineLimit: (filePath, content) => {
      // Nunca incrustar lo que viva bajo assets/keep-as-file
      if (filePath.includes("keep-as-file")) return false;
      // Incrustar solo por debajo de 2 KiB
      return content.length < 2048;
    },
  },
});
