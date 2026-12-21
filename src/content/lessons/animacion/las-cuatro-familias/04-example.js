async function abrirFicha(ficha, filas) {
  await ficha.animate(
    [{ opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1 }],
    { duration: 180, easing: 'ease-out', fill: 'forwards' }
  ).finished;

  // Solo despues de que la ficha exista visualmente, entran las filas.
  filas.forEach((fila, i) => {
    fila.animate(
      [{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }],
      { duration: 160, delay: i * 40, easing: 'ease-out', fill: 'backwards' }
    );
  });
}
