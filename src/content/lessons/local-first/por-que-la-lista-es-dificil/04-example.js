// Cada lista afirma un conjunto de pares ordenados; la union puede ser imposible
const paresDe = (lista) =>
  lista.flatMap((x, i) => lista.slice(i + 1).map((y) => `${x} antes de ${y}`));

paresDe(["a", "X", "b"]); // a antes de X, a antes de b, X antes de b
paresDe(["a", "Y", "b"]); // a antes de Y, a antes de b, Y antes de b

// La union no dice nada sobre X frente a Y: el orden queda sin determinar
// Y si cada replica lo completa a su manera, las dos listas son distintas
