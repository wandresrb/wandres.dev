function medirCicloCompleto() {
  const t0 = performance.now();
  document.body.style.setProperty("--sonda", Math.random().toFixed(6));
  // Leer una propiedad geometrica fuerza estilo y layout ahora mismo.
  void document.body.offsetHeight;
  return performance.now() - t0;
}

const muestras = Array.from({ length: 50 }, medirCicloCompleto).sort((a, b) => a - b);
console.log(
  `estilo+layout  mediana ${muestras[25].toFixed(2)} ms  p95 ${muestras[47].toFixed(2)} ms`
);
