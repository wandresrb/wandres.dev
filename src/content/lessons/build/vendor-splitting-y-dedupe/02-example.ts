// vite.config.ts — vendor subdividido por familia con advancedChunks
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        advancedChunks: {
          minSize: 20_000,
          groups: [
            { name: "vendor-react", test: /node_modules\/(react|react-dom)\// },
            { name: "vendor-charts", test: /node_modules\/(d3|visx)\// },
            { name: "vendor", test: /node_modules\// },
          ],
        },
      },
    },
  },
});
