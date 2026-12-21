// Recorre los ancestros y muestra quien declara un valor distinto de una propiedad
function origenHeredado(el, prop) {
  const filas = [];
  for (let n = el; n; n = n.parentElement) {
    filas.push({ nodo: n.tagName + (n.id ? '#' + n.id : ''), valor: getComputedStyle(n).getPropertyValue(prop) });
  }
  console.table(filas);
}
origenHeredado($0, 'line-height');
