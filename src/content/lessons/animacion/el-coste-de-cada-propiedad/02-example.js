// Cuenta fotogramas y mide su distribucion durante una animacion.
function perfilarFrames(duracionMs = 3000) {
  const tiempos = [];
  let anterior = null;
  const fin = performance.now() + duracionMs;

  function paso(t) {
    if (anterior !== null) tiempos.push(t - anterior);
    anterior = t;
    if (t < fin) return requestAnimationFrame(paso);

    tiempos.sort((a, b) => a - b);
    const p = (q) => tiempos[Math.floor(tiempos.length * q)].toFixed(1);
    console.log({
      frames: tiempos.length,
      mediana: p(0.5),
      p95: p(0.95),
      peor: tiempos.at(-1).toFixed(1),
    });
  }
  requestAnimationFrame(paso);
}
