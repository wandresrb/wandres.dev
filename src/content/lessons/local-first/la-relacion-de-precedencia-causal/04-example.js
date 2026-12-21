// Cada evento guarda solo sus dependencias directas
const eventos = {
  a1: [],
  a2: ["a1"],
  b1: [],
  b2: ["b1", "a2"], // recepcion del mensaje enviado en a2
  b3: ["b2"],
  c1: [],
  c2: ["c1"],
};

function precede(x, y) {
  return eventos[y].some((p) => p === x || precede(x, p));
}

function concurrentes(x, y) {
  return x !== y && !precede(x, y) && !precede(y, x);
}

precede("a1", "b3");        // true, hay camino a traves del mensaje
concurrentes("a1", "c1");   // true, no hay camino en ningun sentido
