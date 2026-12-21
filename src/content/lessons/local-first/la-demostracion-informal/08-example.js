// La demostracion como prueba: red hostil y comprobacion final
function corrida(operaciones, replicas) {
  const cola = [];
  for (const op of operaciones) {
    const r = alAzar(replicas);
    r.estado = join(r.estado, aplicar(r.estado, op));
    cola.push({ desde: r, carga: r.estado });
    if (Math.random() < 0.3) cola.push(cola[cola.length - 1]); // duplicado
  }
  barajar(cola).forEach((m) => replicas.forEach((r) => {
    r.estado = join(r.estado, m.carga); // entrega desordenada y repetida
  }));
  return replicas.every((r) => iguales(ver(r.estado), ver(replicas[0].estado)));
}
