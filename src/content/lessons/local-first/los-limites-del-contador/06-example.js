// Reserva: el total se reparte una vez y despues solo se mueve entre replicas
function crearReserva(inicial) {
  return { inicial, gastado: {}, cedido: {} }; // gastado y cedido solo crecen
}

function cuota(c, r) {
  const salidas = Object.values(c.cedido[r] ?? {}).reduce((s, n) => s + n, 0);
  const entradas = Object.values(c.cedido).reduce((s, d) => s + (d[r] ?? 0), 0);
  return (c.inicial[r] ?? 0) - salidas + entradas;
}

function disponible(c, r) {
  return cuota(c, r) - (c.gastado[r] ?? 0);
}

function gastar(c, r, n) {
  if (n > disponible(c, r)) return { ok: false, estado: c }; // rechazo local, sin red
  return { ok: true, estado: { ...c, gastado: incrementar(c.gastado, r, n) } };
}

function ceder(c, de, a, n) {
  if (n > disponible(c, de)) return { ok: false, estado: c };
  const destinos = incrementar(c.cedido[de] ?? {}, a, n);
  return { ok: true, estado: { ...c, cedido: { ...c.cedido, [de]: destinos } } };
}
