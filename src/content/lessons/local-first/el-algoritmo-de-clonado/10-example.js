// aisla el coste real del recorrido, sin worker de por medio
const grafo = Array.from({ length: 100_000 }, (_, i) => ({
  id: i,
  nombre: 'registro ' + i,
  etiquetas: ['alfa', 'beta'],
  meta: { visto: false, version: 1 },
}));

let t = performance.now();
structuredClone(grafo);
console.log('grafo de objetos', (performance.now() - t).toFixed(1), 'ms');

// mismo volumen de bytes, un solo nodo
const plano = new Float64Array(600_000);
t = performance.now();
structuredClone(plano);
console.log('array tipado', (performance.now() - t).toFixed(1), 'ms');
