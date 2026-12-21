function montar(contenedor) {
  const ac = new AbortController();
  const { signal } = ac;

  contenedor.addEventListener('scroll', onScroll, { passive: true, signal });
  addEventListener('resize', onResize, { signal });
  document.addEventListener('visibilitychange', onVisibilidad, { signal });

  const bucle = crearBucle(paso);
  bucle.arrancar();
  signal.addEventListener('abort', () => bucle.parar());

  return () => ac.abort();
}
