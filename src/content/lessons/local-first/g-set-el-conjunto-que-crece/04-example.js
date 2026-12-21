const iguales = (a, b) =>
  a.elementos.size === b.elementos.size &&
  [...a.elementos].every((e) => b.elementos.has(e));

const x = crear(["a", "b"]);
const y = crear(["b", "c"]);
const z = crear(["c", "d"]);

iguales(mezclar(x, x), x);                                     // idempotente
iguales(mezclar(x, y), mezclar(y, x));                         // conmutativa
iguales(mezclar(mezclar(x, y), z), mezclar(x, mezclar(y, z))); // asociativa
