// Replicacion ingenua: cada replica guarda un numero y envia el resultado
function crearReplica(id, valor = 0) {
  return { id, valor };
}

function incrementar(r) {
  return { ...r, valor: r.valor + 1 };
}

// La unica fusion honesta sobre un entero suelto: elegir uno de los dos
function fusionarPorMaximo(a, b) {
  return { ...a, valor: Math.max(a.valor, b.valor) };
}

let ana = crearReplica("ana", 42);
let ben = crearReplica("ben", 42);

ana = incrementar(ana); // 43, sin conexion, en el metro
ben = incrementar(ben); // 43, sin conexion, en otro pais

fusionarPorMaximo(ana, ben).valor; // 43 despues de dos incrementos
