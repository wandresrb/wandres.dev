const fondo = new CapaCache(ancho, alto, dpr);

function pintar() {
  fondo.actualizar(c => {
    dibujarRejilla(c, ancho, alto);
    dibujarEjes(c, ancho, alto);
  });
  ctx.clearRect(0, 0, ancho, alto);
  fondo.pintarEn(ctx, 0, 0, ancho, alto);   // una copia, en lugar de reconstruir
  dibujarDatos(ctx, escena);
}
