// Reconexion tras una desconexion larga: coste multiplicativo
function reconciliar(pendientesLocales, historialServidor) {
  let mias = pendientesLocales;
  for (const remota of historialServidor) {       // k operaciones del servidor
    let op = remota;
    const siguiente = [];
    for (const local of mias) {                   // m operaciones mias
      siguiente.push(transformar(local, op));
      op = transformar(op, local);
    }
    mias = siguiente;
    aplicarLocalmente(op);
  }
  return mias; // se han hecho del orden de m por k transformaciones
}
