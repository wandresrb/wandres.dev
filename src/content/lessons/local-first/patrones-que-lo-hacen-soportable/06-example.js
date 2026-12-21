// Esquema en dos zonas: escalares indexables arriba, carga util opaca abajo.
const registro = {
  id: doc.id,                     // clave primaria
  autorId: doc.autor.id,          // indexado
  actualizado: doc.actualizado,   // indexado, para ordenar
  version: 3,                     // version del codec, imprescindible
  cuerpo: codificar(doc.bloques), // ArrayBuffer: un solo nodo
};
