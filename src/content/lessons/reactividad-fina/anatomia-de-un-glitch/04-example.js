function verificarConsistencia(nodos) {
  for (const n of nodos) {
    if (!n.fn) continue;
    const recalculado = evaluarDesdeCero(n);
    if (!n.iguales(n.valor, recalculado)) {
      throw new Error(`inconsistencia en ${n.nombre}: cache ${n.valor}, real ${recalculado}`);
    }
  }
}
