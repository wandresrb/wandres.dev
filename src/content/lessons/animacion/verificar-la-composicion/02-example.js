// Pegar en la consola. Bloquea 1.5 segundos tras medio segundo de margen.
setTimeout(() => {
  const fin = performance.now() + 1500;
  while (performance.now() < fin) { /* ocupado */ }
}, 500);
