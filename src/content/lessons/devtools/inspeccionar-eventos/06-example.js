// Manejadores en el elemento y en toda su cadena de ancestros
function listenersDeLaCadena(el) {
  const filas = [];
  for (let n = el; n; n = n.parentElement || (n === document.documentElement ? document : null)) {
    const l = getEventListeners(n);
    for (const tipo of Object.keys(l)) {
      filas.push({ nodo: n.nodeName, tipo, cuantos: l[tipo].length });
    }
    if (n === document) break;
  }
  console.table(filas);
}
listenersDeLaCadena($0);
