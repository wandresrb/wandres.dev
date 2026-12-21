// Variante destructiva: el borrado elimina el nodo de verdad
function borrarFisico(rep, id) {
  const i = rep.lista.findIndex((n) => clave(n.id) === clave(id));
  if (i >= 0) { rep.lista.splice(i, 1); rep.indice.delete(clave(id)); }
  return { tipo: "borrarFisico", id };
}

function escenario(borrado) {
  const ana = crearReplica("ana"), beto = crearReplica("beto");
  const base = escribir(ana, 0, "HOLA");
  for (const op of base) recibir(beto, op);
  const idL = idVisible(ana, 2);                 // la letra L
  const opBorrar = borrado(ana, idL);            // ana la quita
  const opsBeto = escribir(beto, 3, "ITO");      // beto escribe justo detras de ella
  for (const op of opsBeto) recibir(ana, op);
  if (opBorrar.tipo === "borrar") recibir(beto, opBorrar);
  return { ana, beto };
}
