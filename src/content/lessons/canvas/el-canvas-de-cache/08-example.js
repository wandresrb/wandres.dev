const atlas = new Atlas(dpr);
const ctxMedida = document.createElement('canvas').getContext('2d');
ctxMedida.font = '600 13px system-ui';

function etiqueta(texto) {
  const ancho = Math.ceil(ctxMedida.measureText(texto).width) + 2;
  return atlas.anadir(texto, ancho, 18, c => {
    c.font = '600 13px system-ui';
    c.textBaseline = 'middle';
    c.fillStyle = '#cdd6f4';
    c.fillText(texto, 1, 9);
  });
}

for (const p of puntos) { etiqueta(p.nombre); }     // se construye una vez
function dibujar(ctx, puntos) {
  for (const p of puntos) atlas.copiar(ctx, p.nombre, p.x + 6, p.y - 9);
}
