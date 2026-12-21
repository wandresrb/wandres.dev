// Sondeo que se pausa cuando nadie mira y que no se acumula
let temporizador = null;

function arrancarSondeo(intervaloMs = 30_000) {
  pararSondeo();
  temporizador = setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    await actualizarDatos();
  }, intervaloMs);
}

function pararSondeo() {
  if (temporizador) clearInterval(temporizador);
  temporizador = null;
}

document.addEventListener('visibilitychange', () => {
  document.visibilityState === 'visible' ? arrancarSondeo() : pararSondeo();
});
