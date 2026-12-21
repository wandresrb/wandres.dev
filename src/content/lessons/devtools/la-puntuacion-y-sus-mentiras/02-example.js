// Cuantifica la variabilidad de tu propio entorno antes de fijar umbrales
async function medirVariabilidad(url, repeticiones = 7) {
  const medidas = [];
  for (let i = 0; i < repeticiones; i++) {
    const marco = document.createElement('iframe');
    marco.style.cssText = 'position:absolute;left:-9999px;width:412px;height:823px';
    const t0 = performance.now();
    const cargado = new Promise(r => { marco.onload = r; });
    marco.src = url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now();
    document.body.append(marco);
    await cargado;
    medidas.push(performance.now() - t0);
    marco.remove();
    await new Promise(r => setTimeout(r, 500));
  }

  const ord = medidas.slice().sort((a, b) => a - b);
  const mediana = ord[Math.floor(ord.length / 2)];
  const min = ord[0], max = ord.at(-1);
  console.table([{
    repeticiones,
    medianaMs: Math.round(mediana),
    minMs: Math.round(min),
    maxMs: Math.round(max),
    dispersion: Math.round(100 * (max - min) / mediana) + '%'
  }]);
  console.log('Cualquier umbral mas estrecho que esta dispersion producira fallos aleatorios.');
  return medidas;
}

// await medirVariabilidad(location.href, 7);
