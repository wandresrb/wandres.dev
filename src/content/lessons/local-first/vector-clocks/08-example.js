function esEntregable(vLocal, sello, origen) {
  for (const id of Object.keys(sello)) {
    const esperado = id === origen ? (vLocal[id] ?? 0) + 1 : vLocal[id] ?? 0;
    if (sello[id] > esperado) return false; // falta algo de su pasado causal
  }
  return true;
}

function intentarEntregar(reloj, pendientes, aplicar) {
  let progreso = true;
  while (progreso) { // desbloquear uno puede desbloquear a otros
    progreso = false;
    for (const ev of [...pendientes]) {
      if (!esEntregable(reloj.v, ev.sello, ev.origen)) continue;
      pendientes.delete(ev);
      alRecibir(reloj, ev.sello);
      aplicar(ev);
      progreso = true;
    }
  }
}
