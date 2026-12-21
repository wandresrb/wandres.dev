// Estado: un mapa de identificador de replica a total aportado por ella
function crear() {
  return {};
}

function incrementar(g, replica, cantidad = 1) {
  if (!Number.isInteger(cantidad) || cantidad < 0) {
    throw new RangeError("un contador creciente solo admite incrementos no negativos");
  }
  return { ...g, [replica]: (g[replica] ?? 0) + cantidad };
}

function valor(g) {
  return Object.values(g).reduce((suma, n) => suma + n, 0);
}

function fusionar(a, b) {
  const salida = { ...a };
  for (const replica of Object.keys(b)) {
    salida[replica] = Math.max(salida[replica] ?? 0, b[replica]);
  }
  return salida;
}
