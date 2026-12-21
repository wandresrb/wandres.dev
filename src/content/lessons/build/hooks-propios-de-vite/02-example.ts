config(config, { command }) {
  return {
    optimizeDeps: {
      include: ['libreria-pesada'],
    },
    define: {
      __ES_BUILD__: JSON.stringify(command === 'build'),
    },
  }
}
