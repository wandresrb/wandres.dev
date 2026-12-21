function medirLectura(ancho = 1024, alto = 1024, muestras = 30) {
  const resultados = {};
  for (const wrf of [false, true]) {
    const c = document.createElement('canvas');
    c.width = ancho; c.height = alto;
    const ctx = c.getContext('2d', { willReadFrequently: wrf });
    // Trabajo pendiente, para que la lectura tenga que esperar a algo
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = `hsl(${i * 7} 70% 50%)`;
      ctx.fillRect(Math.random() * ancho, Math.random() * alto, 60, 60);
    }
    ctx.getImageData(0, 0, 1, 1);          // calentar
    const t0 = performance.now();
    for (let i = 0; i < muestras; i++) {
      ctx.fillRect(i, i, 10, 10);          // ensuciar para forzar sincronizacion
      ctx.getImageData(0, 0, ancho, alto);
    }
    resultados[wrf ? 'willReadFrequently' : 'acelerado'] =
      +((performance.now() - t0) / muestras).toFixed(2);
    c.width = c.height = 0;
  }
  return resultados;
}
