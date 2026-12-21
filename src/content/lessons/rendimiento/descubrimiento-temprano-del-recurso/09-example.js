// Cuanto de tu retraso de carga es establecimiento de conexion.
const r = performance.getEntriesByType('resource')
  .find((x) => x.name.includes('hero'));

console.log('DNS       ', Math.round(r.domainLookupEnd - r.domainLookupStart) + 'ms');
console.log('Conexion  ', Math.round(r.connectEnd - r.connectStart) + 'ms');
console.log('Espera    ', Math.round(r.responseStart - r.requestStart) + 'ms');
console.log('Descarga  ', Math.round(r.responseEnd - r.responseStart) + 'ms');
