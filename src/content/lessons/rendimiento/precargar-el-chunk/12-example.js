// vite.config.js — ajustar que se precarga, no si se precarga
export default {
  build: {
    modulePreload: {
      polyfill: true,   // navegadores sin soporte de modulepreload
      resolveDependencies(url, deps, { hostId, hostType }) {
        // Precargar solo las dependencias grandes; las minusculas no compensan
        return deps.filter((d) => !d.includes('micro-'));
      },
    },
  },
};
