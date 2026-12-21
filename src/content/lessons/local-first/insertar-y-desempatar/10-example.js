function aplicar(rep, op) {
  if (op.tipo === "insertar") {
    if (!rep.indice.has(clave(op.padre))) return false;   // aun no tengo el ancla
    if (rep.indice.has(clave(op.id))) return true;        // ya la tenia: idempotente
    rep.reloj = Math.max(rep.reloj, op.id.contador);      // regla dos del reloj
    integrar(rep, { id: op.id, padre: op.padre, valor: op.valor, borrado: false });
    return true;
  }
  const objetivo = rep.indice.get(clave(op.id));
  if (!objetivo) return false;
  objetivo.borrado = true;
  return true;
}

function recibir(rep, op) {
  rep.pendientes.push(op);
  let progreso = true;
  while (progreso) {                                      // reintentar hasta estancarse
    progreso = false;
    for (let i = 0; i < rep.pendientes.length; i += 1) {
      if (aplicar(rep, rep.pendientes[i])) {
        rep.pendientes.splice(i, 1); i -= 1; progreso = true;
      }
    }
  }
}
