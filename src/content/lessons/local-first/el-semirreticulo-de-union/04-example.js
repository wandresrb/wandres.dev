// El orden se puede leer desde la mezcla: x <= y equivale a mezclar y obtener y
const esMenorOIgual = (x, y) => sonIguales(join(x, y), y);

// Semirreticulo de conjuntos: la union es la cota superior minima
const join = (a, b) => new Set([...a, ...b]);

const x = new Set(["a"]);
const y = new Set(["b"]);
join(x, y);              // Set { "a", "b" }: contiene a los dos
esMenorOIgual(x, y);     // false: x sabe algo que y ignora
esMenorOIgual(y, x);     // false: y sabe algo que x ignora, son incomparables
