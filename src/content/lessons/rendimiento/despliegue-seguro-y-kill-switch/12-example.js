// Cubeta estable por navegador, no por sesion.
function cubeta() {
  let v = localStorage.getItem('sw-cubeta');
  if (v === null) {
    v = String(Math.floor(Math.random() * 100));
    localStorage.setItem('sw-cubeta', v);
  }
  return Number(v);
}

const PORCENTAJE = 5; // se sube desde la configuracion, no en el codigo
if ('serviceWorker' in navigator && cubeta() < PORCENTAJE) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
  );
}
