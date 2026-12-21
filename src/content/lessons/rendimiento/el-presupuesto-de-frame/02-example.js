async function frecuenciaDePanel(muestras = 90) {
  const marcas = [];
  await new Promise((resolver) => {
    requestAnimationFrame(function paso(t) {
      marcas.push(t);
      marcas.length < muestras ? requestAnimationFrame(paso) : resolver();
    });
  });
  const deltas = marcas.slice(1).map((t, i) => t - marcas[i]).sort((a, b) => a - b);
  const mediana = deltas[Math.floor(deltas.length / 2)];
  return { hz: Math.round(1000 / mediana), intervaloMs: +mediana.toFixed(2) };
}

console.log(await frecuenciaDePanel());
