function medirClonado(nombre, construir, repeticiones = 20) {
  const dato = construir();
  structuredClone(dato);                        // calentar
  const t0 = performance.now();
  for (let i = 0; i < repeticiones; i++) structuredClone(dato);
  const ms = (performance.now() - t0) / repeticiones;
  const bytes = new Blob([JSON.stringify(dato)]).size;   // aproximacion del volumen
  console.log(`${nombre.padEnd(30)} ${ms.toFixed(2)} ms  (~${(bytes / 1024).toFixed(0)} KB)`);
}

const N = 50_000;
medirClonado('Float64Array 50k', () => new Float64Array(N).map((_, i) => i * 1.5));
medirClonado('array de numeros 50k', () => Array.from({ length: N }, (_, i) => i * 1.5));
medirClonado('array de objetos 50k x 8', () => Array.from({ length: N }, (_, i) => ({
  id: i, nombre: `n${i}`, total: i * 1.5, activo: i % 2 === 0,
  fecha: Date.now(), tipo: 'x', grupo: i % 10, nota: null,
})));
medirClonado('Map de 50k entradas', () => new Map(Array.from({ length: N }, (_, i) => [i, { v: i }])));
