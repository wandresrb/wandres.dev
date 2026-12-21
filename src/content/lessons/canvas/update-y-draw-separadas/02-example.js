function marco(ahora) {
  const dt = Math.min(50, ahora - anterior);
  anterior = ahora;
  aplicarEntrada(mundo, entrada);
  actualizar(mundo, dt);
  dibujar(ctx, mundo);
  requestAnimationFrame(marco);
}
requestAnimationFrame(marco);
