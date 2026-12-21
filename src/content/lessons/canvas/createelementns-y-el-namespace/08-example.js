const NS = 'http://www.w3.org/2000/svg';

function el(nombre, atributos = {}, hijos = []) {
  const nodo = document.createElementNS(NS, nombre);
  for (const [k, v] of Object.entries(atributos)) {
    if (v == null || v === false) continue;
    nodo.setAttribute(k, String(v));
  }
  for (const h of hijos) {
    nodo.appendChild(typeof h === 'string' ? document.createTextNode(h) : h);
  }
  return nodo;
}

// Uso
const grafico = el('svg', { viewBox: '0 0 200 100', width: 400 }, [
  el('rect', { x: 10, y: 10, width: 60, height: 80, fill: '#89b4fa' }),
  el('text', { x: 40, y: 100, 'text-anchor': 'middle', 'font-size': 12 }, ['A']),
]);
