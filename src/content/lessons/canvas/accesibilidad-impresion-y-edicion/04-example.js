// Regenerar la escena a 4x para imprimir
function exportarParaImprimir(dibujarEscena, ancho, alto, factor = 4) {
  const c = document.createElement('canvas');
  c.width = ancho * factor;
  c.height = alto * factor;
  const ctx = c.getContext('2d');
  ctx.scale(factor, factor);
  dibujarEscena(ctx);           // la misma funcion, en unidades logicas
  return c.toDataURL('image/png');
}

const img = new Image();
img.src = exportarParaImprimir(dibujarEscena, 600, 300, 4);
img.className = 'solo-impresion';
document.body.appendChild(img);
