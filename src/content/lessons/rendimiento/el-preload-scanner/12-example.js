const recursos = performance.getEntriesByType('resource')
  .sort((a, b) => a.startTime - b.startTime);

const primero = recursos[0];
console.log('primer recurso:', primero.name, Math.round(primero.startTime), 'ms');
// Compara con el instante de inicio del recurso de tu elemento principal.
