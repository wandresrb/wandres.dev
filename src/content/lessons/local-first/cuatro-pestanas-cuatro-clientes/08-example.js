// Pestana A y pestana B ejecutan esto a la vez sobre su propia copia en memoria
const doc = cacheEnMemoria.get(id);     // ambas leyeron la version 7
doc.etiquetas.push(nueva);              // A anade una, B anade otra
await guardar(doc);                     // la ultima en escribir borra a la otra
