// Un sello es el par contador logico mas identificador de replica
function comparar(a, b) {
  if (a.t !== b.t) return a.t - b.t;
  if (a.replica < b.replica) return -1;
  if (a.replica > b.replica) return 1;
  return 0; // mismo sello: es el mismo evento
}

const ganador = (x, y) => (comparar(x, y) >= 0 ? x : y);
