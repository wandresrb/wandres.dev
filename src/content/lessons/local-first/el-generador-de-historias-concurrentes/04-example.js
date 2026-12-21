function ejecutar(tipo, n, historia, alcanzable = () => true) {
  const replicas = Array.from({ length: n }, () => tipo.vacio());
  const red = [];
  for (const ev of historia) {
    const r = ev.replica % n;
    if (ev.clase === 'local') {
      replicas[r] = tipo.aplicar(replicas[r], ev.op);
      red.push({ de: r, estado: replicas[r] });
    } else if (ev.clase === 'entrega' && red.length > 0) {
      const i = ev.indice % red.length, msg = red[i], destino = ev.destino % n;
      if (!ev.duplicado) red.splice(i, 1);
      if (destino !== msg.de && alcanzable(msg.de, destino, ev.reloj)) {
        replicas[destino] = tipo.unir(replicas[destino], msg.estado);
      }
    }
  }
  // Reposo: cada replica ve todo lo pendiente, pero en su propio orden.
  const pendientes = red.map((m) => m.estado).concat(replicas.slice());
  for (let d = 0; d < n; d += 1) {
    for (let k = 0; k < pendientes.length; k += 1) {
      replicas[d] = tipo.unir(replicas[d], pendientes[(d + k) % pendientes.length]);
    }
  }
  return replicas;
}
