function anclaEn(rep, pos) {          // sello del predecesor para insertar en pos
  let vistos = 0, ancla = RAIZ;
  for (const n of rep.lista) {
    if (n.borrado) continue;
    if (vistos === pos) break;
    ancla = n.id; vistos += 1;
  }
  return ancla;                        // pos cero devuelve la raiz: sin caso especial
}

function idVisible(rep, pos) {         // sello del nodo que ocupa la posicion pos
  let vistos = 0;
  for (const n of rep.lista) {
    if (n.borrado) continue;
    if (vistos === pos) return n.id;
    vistos += 1;
  }
  return null;
}

function escribir(rep, pos, cadena) {  // una rafaga: cada nodo cuelga del anterior
  const ops = [];
  let padre = anclaEn(rep, pos);
  for (const ch of cadena) { const op = insertar(rep, padre, ch); ops.push(op); padre = op.id; }
  return ops;
}
