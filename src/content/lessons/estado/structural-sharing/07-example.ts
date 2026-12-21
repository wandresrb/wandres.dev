const grande = Object.fromEntries(
  Array.from({ length: 1000 }, (_, i) => [`k${i}`, { pesado: new Array(1000) }]),
);
const copia = { ...grande, k0: { pesado: [] } };
// Se copiaron 1000 punteros, NO 1000 arrays de 1000 elementos.
copia.k1 === grande.k1;   // true -> los 999 valores no tocados se comparten
