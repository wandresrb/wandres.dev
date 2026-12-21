// vite.config.js  — el visualizador funciona sobre la salida de Rollup
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  build: { sourcemap: true },
  plugins: [
    visualizer({
      filename: 'stats.html',
      gzipSize: true,
      brotliSize: true,
      template: 'treemap',   // 'sunburst' y 'network' tambien existen
    }),
  ],
});
