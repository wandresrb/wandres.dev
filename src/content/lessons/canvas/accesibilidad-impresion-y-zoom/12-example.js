const forzado = matchMedia('(forced-colors: active)');
forzado.addEventListener('change', redibujar);

function paleta() {
  return forzado.matches
    ? { fondo: 'Canvas', tinta: 'CanvasText', acento: 'Highlight' }
    : { fondo: '#1e1e2e', tinta: '#cdd6f4', acento: '#89b4fa' };
}
