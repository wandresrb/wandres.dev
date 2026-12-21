// Utilidad de desarrollo: bloquea el hilo principal a demanda.
globalThis.bloquear = (ms = 1500) => {
  const fin = performance.now() + ms;
  while (performance.now() < fin) { /* ocupado */ }
};
