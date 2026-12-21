// Numeracion por emisor y tabla de reconocidos: toda la contabilidad necesaria
let siguiente = 0;
const almacen  = new Map();  // numero de secuencia a delta
const acuse    = new Map();  // destinatario a ultimo numero reconocido

function emitir(d) {
  almacen.set(siguiente++, d);
}

function tramoPara(destino) {
  const desde = (acuse.get(destino) ?? -1) + 1;
  if (!almacen.has(desde)) return { tipo: "estado", cuerpo: estado }; // hueco: mandar todo
  const trozos = [...almacen].filter(([n]) => n >= desde).map(([, d]) => d);
  return { tipo: "tramo", desde, cuerpo: trozos.reduce(mezclar, {}) };
}
