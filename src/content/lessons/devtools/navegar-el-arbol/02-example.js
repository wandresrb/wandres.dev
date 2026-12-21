// Comparar el estilo computado de dos nodos seleccionados consecutivamente
const a = getComputedStyle($1), b = getComputedStyle($0);
const distintos = [...a].filter(p => a.getPropertyValue(p) !== b.getPropertyValue(p));
console.table(distintos.map(p => ({ propiedad: p, uno: a.getPropertyValue(p), dos: b.getPropertyValue(p) })));
