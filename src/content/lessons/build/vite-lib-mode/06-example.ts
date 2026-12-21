// varias entradas: cada una es una subruta publicable
export default defineConfig({
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        utils: "src/utils/index.ts",
      },
      formats: ["es"],
    },
  },
});
