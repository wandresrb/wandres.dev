function coloresDelSistema() {
  const sonda = document.createElement('div');
  sonda.style.cssText = 'position:absolute;width:0;height:0;color:CanvasText;' +
                        'background-color:Canvas;border-color:LinkText';
  document.body.appendChild(sonda);
  const c = getComputedStyle(sonda);
  const paleta = { texto: c.color, fondo: c.backgroundColor, acento: c.borderColor };
  sonda.remove();
  return paleta;
}

const forzado = matchMedia('(forced-colors: active)');
function paletaActual() {
  return forzado.matches ? coloresDelSistema() : paletaDeLaMarca;
}
forzado.addEventListener('change', redibujar);
