// Aislar las dependencias estables en un chunk vendor que rara vez cambia
export default {
  output: {
    manualChunks(id) {
      if (id.includes("node_modules")) return "vendor";
    },
  },
};
