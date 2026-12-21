export default defineConfig({
  optimizeDeps: {
    include: ["paquete-cjs-raro"],
    // Marca explicita para los paquetes CJS que el lexer no resuelve solo
    needsInterop: ["paquete-cjs-raro"],
  },
});
