// Esquema del mecanismo, simplificado
function asegurarActualizado(nodo) {
  if (nodo.epocaVerificada === EpocaGlobal) return;   // ya comprobado este ciclo
  nodo.epocaVerificada = EpocaGlobal;
  for (const p of nodo.productores) {
    asegurarActualizado(p);
    if (p.version !== nodo.versionesVistas.get(p)) { recalcular(nodo); return; }
  }
}
