// viewport: el hueco en pixeles. vb: los cuatro numeros del viewBox
function transformacionDeViewBox(viewport, vb) {
  const sx = viewport.ancho / vb.ancho;
  const sy = viewport.alto / vb.alto;
  const escala = Math.min(sx, sy);                 // uniforme: el menor de los dos
  const tx = (viewport.ancho - vb.ancho * escala) / 2 - vb.x * escala;
  const ty = (viewport.alto - vb.alto * escala) / 2 - vb.y * escala;
  return { escala, tx, ty };                        // equivale a translate(tx,ty) scale(escala)
}
