function reproducirSerie(barra, serie) {
  const maximo = Math.max(...serie);
  const alturas = serie.map((v) => `scaleY(${(v / maximo).toFixed(4)})`);
  return barra.animate(
    { transform: alturas },
    { duration: serie.length * 90, easing: 'linear', fill: 'forwards' }
  );
}
