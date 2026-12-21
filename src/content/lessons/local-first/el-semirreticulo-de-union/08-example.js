// El registro de ultima escritura tambien es un semirreticulo de union
// si el desempate es total y no depende de quien mezcla
const joinLWW = (a, b) => {
  if (b.ts !== a.ts) return b.ts > a.ts ? b : a;
  if (b.replica !== a.replica) return b.replica > a.replica ? b : a;
  return a; // mismo instante y misma replica: es el mismo hecho
};

// Converge de forma impecable y pierde trabajo de forma impecable.
// El teorema no distingue entre esas dos cosas: eso te toca a ti.
