// Dos codificaciones del mismo gesto. Sin concurrencia dan lo mismo.
function moverDescompuesto(doc, nodo, nuevoPadre) {
  const copia = structuredClone(doc.nodos[nodo]); // instantanea, ya obsoleta
  delete doc.nodos[nodo];                          // el original deja de existir
  const nuevoId = crypto.randomUUID();             // identidad distinta
  doc.nodos[nuevoId] = { ...copia, padre: nuevoPadre };
  return nuevoId;
}

function moverNativo(doc, nodo, nuevoPadre) {
  doc.padre[nodo] = nuevoPadre; // una escritura, misma identidad, mismo contenido vivo
  return nodo;
}
