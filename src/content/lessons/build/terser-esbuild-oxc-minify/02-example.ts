// vite.config.ts — elegir y afinar el minificador
export default defineConfig({
  build: {
    minify: "terser",           // por defecto seria "esbuild"
    terserOptions: {
      compress: { passes: 2 },  // rendimientos decrecientes a partir de aqui
      mangle: true,
    },
  },
});
