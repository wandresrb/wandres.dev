function volcar(nodos) {
  const lineas = [];
  for (const n of nodos) {
    const salida = n.observadores ? [...n.observadores] : [];
    for (const o of salida) lineas.push(`${n.nombre} --> ${o.nombre}`);
  }
  return lineas.join('\n');
}

function descendientes(nodo, vistos = new Set()) {
  for (const o of nodo.observadores ?? []) {
    if (vistos.has(o)) continue;
    vistos.add(o);
    descendientes(o, vistos);
  }
  return vistos.size;
}
