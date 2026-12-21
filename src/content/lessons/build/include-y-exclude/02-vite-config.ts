export default defineConfig({
  optimizeDeps: {
    include: [
      "libreria-pesada",          // llega solo por un import dinamico tardio
      "paquete-padre > anidada",  // una dep anidada que importas en profundidad
      "mi-lib/feature",           // un subpath concreto de un paquete
    ],
  },
});
