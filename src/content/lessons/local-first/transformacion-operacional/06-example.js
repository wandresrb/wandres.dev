// Insercion frente a insercion concurrente
function transformarInsertInsert(a, b) {
  if (a.pos < b.pos) return a;                                  // b queda a la derecha
  if (a.pos > b.pos) return { ...a, pos: a.pos + b.texto.length };
  // Empate exacto: hace falta un criterio total, estable y compartido
  return a.sitio < b.sitio ? a : { ...a, pos: a.pos + b.texto.length };
}

// Insercion frente a borrado concurrente
function transformarInsertDelete(a, b) {
  return a.pos > b.pos ? { ...a, pos: a.pos - b.largo } : a;
}
