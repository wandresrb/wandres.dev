// Auditoria completa del consumo del origen, ordenada de mayor a menor
const entradas = Object.keys(localStorage)
  .map((k) => [k, (k.length + localStorage.getItem(k).length) * 2])
  .sort((a, b) => b[1] - a[1]);

const total = entradas.reduce((acc, [, bytes]) => acc + bytes, 0);
console.table(entradas); // los tres primeros suelen explicar casi todo
