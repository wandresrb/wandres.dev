// Version vector de un objeto replicado
function actualizarLocal(vv, idPropio) {
  vv[idPropio] = (vv[idPropio] ?? 0) + 1; // solo las escrituras propias cuentan
  return vv;
}

function fusionar(vvLocal, vvRemoto) {
  for (const id of Object.keys(vvRemoto)) {
    vvLocal[id] = Math.max(vvLocal[id] ?? 0, vvRemoto[id]);
  }
  return vvLocal; // sin incremento: recibir no origina una version nueva
}
