const estado = { filas: Array.from({ length: 100_000 }, (_, i) => ({ i, v: 0 })) };

let t = performance.now();
const prof = structuredClone(estado);            // clona las 100 000 filas
console.log("profunda:", performance.now() - t);

t = performance.now();
const sup = { ...estado, filas: estado.filas };  // reutiliza el mismo array
console.log("superficial:", performance.now() - t);
