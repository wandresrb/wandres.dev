// Estado: un mapa de identificador de replica a su contribucion acumulada
function mezclar(a, b) {
  const salida = { ...a };
  for (const [replica, n] of Object.entries(b)) {
    salida[replica] = Math.max(salida[replica] ?? 0, n);
  }
  return salida;
}

function incrementar(estado, replica, n = 1) {
  return { ...estado, [replica]: (estado[replica] ?? 0) + n };
}

const valor = (estado) => Object.values(estado).reduce((s, n) => s + n, 0);
