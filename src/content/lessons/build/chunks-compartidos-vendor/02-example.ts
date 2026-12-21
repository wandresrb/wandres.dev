// vite.config.ts — vendor subdividido por familia con la forma funcion
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("react")) return "vendor-react";
          if (id.includes("d3") || id.includes("visx")) return "vendor-charts";
          return "vendor";
        },
      },
    },
  },
});
