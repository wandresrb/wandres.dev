// Vista del documento en un punto del pasado.
// Es una copia muy barata porque comparte memoria con el original.
const vistaAntigua = A.view(doc, antes);
console.log(vistaAntigua.nombre);

// Que cambio entre dos versiones: una lista de parches.
const parches = A.diff(doc, antes, A.getHeads(doc));

// Metadatos de todos los cambios posteriores a un punto.
const meta = A.getChangesMetaSince(doc, antes);
for (const c of meta) {
  console.log(c.hash, c.actor, c.time, c.message);
}

// Detalle completo de un cambio concreto, incluidas sus operaciones.
const detalle = A.inspectChange(doc, meta[0].hash);
