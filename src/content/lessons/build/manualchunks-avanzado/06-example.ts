// Rolldown: advancedChunks con grupos y umbrales
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: "vendor", test: /node_modules/, minSize: 30000 },
            { name: "admin", test: /\/src\/rutas\/admin\// },
          ],
        },
      },
    },
  },
});
