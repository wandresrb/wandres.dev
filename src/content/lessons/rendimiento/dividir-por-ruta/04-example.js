// vite.config.js
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks(id, { getModuleInfo }) {
          // El marco y sus companeros: estables, grandes, usados en todas partes
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'marco';
          // Dependencias grandes y aisladas, en su propio chunk cacheable
          if (id.includes('node_modules/chart.js')) return 'graficas';
          // El resto de node_modules, por defecto
          if (id.includes('node_modules')) return 'vendor';
          // El codigo propio lo reparte el algoritmo automatico
          return undefined;
        },
      },
    },
  },
};
