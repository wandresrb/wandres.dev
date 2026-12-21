/**
 * Compone un efecto en una capa aparte y lo trae al canvas principal.
 * dibujarCapa recibe un contexto limpio del tamano indicado.
 */
function enCapa(ctx, x, y, ancho, alto, dibujarCapa, dpr = 1) {
  const capa = document.createElement('canvas');
  capa.width = Math.ceil(ancho * dpr);
  capa.height = Math.ceil(alto * dpr);
  const c = capa.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  dibujarCapa(c, ancho, alto);
  ctx.drawImage(capa, x, y, ancho, alto);
  capa.width = capa.height = 0;        // liberar el buffer
}

// Uso: una foto con mascara de degradado, sin tocar el resto del canvas
enCapa(ctx, 40, 40, 240, 180, (c, w, h) => {
  c.drawImage(foto, 0, 0, w, h);
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}, window.devicePixelRatio || 1);
