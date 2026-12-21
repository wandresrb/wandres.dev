// Comparacion directa: cuando arranco el primero y cuando el tuyo.
const recursos = performance.getEntriesByType('resource')
  .sort((a, b) => a.startTime - b.startTime);

const primero = recursos[0];
const lcp = recursos.find((r) => r.name.includes('hero'));   // ajusta el filtro

console.log('primer recurso  ', Math.round(primero.startTime) + 'ms', primero.name.split('/').pop());
console.log('recurso del LCP ', Math.round(lcp.startTime) + 'ms', lcp.name.split('/').pop());
console.log('retraso evitable', Math.round(lcp.startTime - primero.startTime) + 'ms');
