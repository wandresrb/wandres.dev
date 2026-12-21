// Todas las custom properties visibles en un elemento, con su valor resuelto
const cs = getComputedStyle($0);
console.table(
  Array.from(cs).filter(p => p.startsWith('--'))
    .map(p => ({ variable: p, valor: cs.getPropertyValue(p).trim() }))
);
