// vite.config.ts — el visualizer solo corre en el build, como ultimo plugin
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  build: {
    rollupOptions: {
      plugins: [
        visualizer({
          filename: "stats/treemap.html",
          template: "treemap",
          gzipSize: true,
          brotliSize: true,
          sourcemap: true,
          open: true,
        }),
      ],
    },
  },
});
