// Aproximacion del tiempo que el parser paso detenido por scripts.
const nav = performance.getEntriesByType('navigation')[0];

const bloqueantes = performance.getEntriesByType('resource')
  .filter((r) => r.initiatorType === 'script' && r.responseEnd < nav.domInteractive)
  .map((r) => ({
    script: r.name.split('/').pop().slice(0, 40),
    origen: new URL(r.name).origin,
    inicio: Math.round(r.startTime),
    fin: Math.round(r.responseEnd),
    ms: Math.round(r.duration),
    bytes: r.encodedBodySize,
  }))
  .sort((a, b) => a.inicio - b.inicio);

console.table(bloqueantes);
console.log('domInteractive:', Math.round(nav.domInteractive), 'ms');
