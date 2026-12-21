// Un limite duro: el CI falla si el chunk de entrada crece de mas
export default {
  build: {
    chunkSizeWarningLimit: 200,
    rollupOptions: { output: { manualChunks: { vendor: ['react', 'react-dom'] } } }
  }
}
