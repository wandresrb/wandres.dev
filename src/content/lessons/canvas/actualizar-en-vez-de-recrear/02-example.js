const NS = 'http://www.w3.org/2000/svg';

function conciliar(padre, datos, {
  clave,          // (d) -> string
  crear,          // (d) -> Element
  actualizar,     // (nodo, d) -> void
  eliminar = n => n.remove(),
}) {
  // Indice de lo que hay ahora
  const previos = new Map();
  for (const n of padre.children) {
    const k = n.dataset.clave;
    if (k != null) previos.set(k, n);
  }

  const fragmento = document.createDocumentFragment();
  const vistos = new Set();

  for (const d of datos) {
    const k = String(clave(d));
    vistos.add(k);
    let nodo = previos.get(k);
    if (!nodo) {
      nodo = crear(d);
      nodo.dataset.clave = k;
      fragmento.appendChild(nodo);
    }
    actualizar(nodo, d);
  }

  if (fragmento.childNodes.length) padre.appendChild(fragmento);

  for (const [k, n] of previos) {
    if (!vistos.has(k)) eliminar(n);
  }
}
