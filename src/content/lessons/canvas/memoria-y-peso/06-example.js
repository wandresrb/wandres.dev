function medirRepintado(dibujar, pasadas = 60) {
  dibujar(); // calentar
  const t0 = performance.now();
  for (let i = 0; i < pasadas; i++) dibujar();
  return (performance.now() - t0) / pasadas;
}
