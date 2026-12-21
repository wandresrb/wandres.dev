// Solo en desarrollo: fuerza el camino de recuperación completo.
(globalThis as any).matarGPU = () => {
  pararBucle();
  liberarRecursos(recursos);
  recursos = null;
  device?.destroy();
  device = null;
  inicializar(canvasActual);
};
