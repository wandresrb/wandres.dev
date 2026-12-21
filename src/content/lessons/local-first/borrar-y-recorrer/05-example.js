function borrar(rep, id) {
  const op = { tipo: "borrar", id };
  aplicar(rep, op);
  return op;
}

// dentro de aplicar, para el caso de borrado:
const objetivo = rep.indice.get(clave(op.id));
if (!objetivo) return false;     // el nodo aun no ha llegado: se encola
objetivo.borrado = true;
return true;
