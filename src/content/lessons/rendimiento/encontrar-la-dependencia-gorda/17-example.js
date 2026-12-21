// vite.config.js
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/la-biblioteca-gorda')) return 'vendor-gorda';
        },
      },
    },
  },
};
