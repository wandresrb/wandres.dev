// Las dos piezas de LSEQ: base que crece al descender y direccion estable por nivel
const politicaDeNivel = new Map();   // se decide una vez por nivel y no cambia jamas

function baseDelNivel(nivel) {
  return 2 ** (nivelBase + nivel);   // el espacio disponible se duplica al bajar
}

function elegirDigito(a, b, nivel) {
  if (!politicaDeNivel.has(nivel)) politicaDeNivel.set(nivel, Math.random() < 0.5);
  const desdeIzquierda = politicaDeNivel.get(nivel);
  const hueco = Math.min(b - a - 1, ventana);
  return desdeIzquierda
    ? a + 1 + Math.floor(Math.random() * hueco)   // cerca del vecino izquierdo
    : b - 1 - Math.floor(Math.random() * hueco);  // cerca del vecino derecho
}
