function observadoresPorFuente(fuentes) {
  return fuentes
    .map(f => ({ nombre: f.nombre, n: f.observadores.size }))
    .sort((a, b) => b.n - a.n);
}
