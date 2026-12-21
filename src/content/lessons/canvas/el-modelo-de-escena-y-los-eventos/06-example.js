function buscarConIndice(rejilla, x, y, tolerancia = 0) {
  const cand = rejilla.candidatos(x, y, tolerancia);
  for (let i = escena.orden.length - 1; i >= 0; i--) {
    const id = escena.orden[i];
    if (!cand.has(id)) continue;              // descartado por el indice
    if (contiene(escena.porId.get(id), x, y, tolerancia)) return id;
  }
  return null;
}
