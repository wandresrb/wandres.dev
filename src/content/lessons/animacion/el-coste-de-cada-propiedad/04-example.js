// Bloquea el hilo principal medio segundo.
setTimeout(() => {
  const fin = performance.now() + 500;
  while (performance.now() < fin) { /* ocupado */ }
}, 1000);
