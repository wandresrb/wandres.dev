// De indice a posicion relativa y vuelta
const rel = Y.createRelativePositionFromTypeIndex(texto, 12);
const abs = Y.createAbsolutePositionFromRelativePosition(rel, doc);
// abs es null si el elemento fue borrado; si no, trae type, index y assoc

// Para enviarla por el canal efimero
const binaria = Y.encodeRelativePosition(rel);
const recuperada = Y.decodeRelativePosition(binaria);
// tambien vale JSON.stringify sobre la posicion relativa
