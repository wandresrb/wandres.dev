// Version B: dos fases. Un solo layout.
function duplicarAlturasBien(filas) {
  const altos = filas.map((fila) => fila.offsetHeight); // todas las lecturas
  filas.forEach((fila, i) => {
    fila.style.height = altos[i] * 2 + 'px';            // todas las escrituras
  });
}
