// La precondicion se implementa como una cola que se reintenta al llegar cada operacion
function recibir(doc, op, pendientes) {
  pendientes.push(op);
  let progreso = true;
  while (progreso) {
    progreso = false;
    for (const p of [...pendientes]) {
      if (!ejecutable(doc, p)) continue;        // faltan uno o los dos vecinos citados
      aplicar(doc, p);
      pendientes.splice(pendientes.indexOf(p), 1);
      progreso = true;                          // aplicar una puede desbloquear a otras
    }
  }
  return pendientes;
}
