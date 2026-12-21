// Aisla el peaje del resto del sistema: sin transacciones, sin disco, sin IPC.
function medirClonado(valor, repeticiones = 20) {
  structuredClone(valor);              // calienta el JIT
  const t0 = performance.now();
  for (let i = 0; i < repeticiones; i++) structuredClone(valor);
  return (performance.now() - t0) / repeticiones;
}

// Compara dos representaciones del MISMO contenido.
const grafo = { ops: Array.from({ length: 20000 }, (_, i) => ({ i, t: "ins", c: "x" })) };
const bytes = new TextEncoder().encode(JSON.stringify(grafo)).buffer;

medirClonado(grafo); // recorre 20001 nodos y sus propiedades
medirClonado(bytes); // recorre 1 nodo opaco
