// Delta: la escritura devuelve la unica casilla que cambio
function incrementarConDelta(g, replica, cantidad = 1) {
  const total = (g[replica] ?? 0) + cantidad;
  return { estado: { ...g, [replica]: total }, delta: { [replica]: total } };
}

// Un delta se aplica con la fusion de siempre y varios se agrupan antes de enviar
const aplicarDelta = fusionar;
const agrupar = (deltas) => deltas.reduce((a, d) => fusionar(a, d), {});
