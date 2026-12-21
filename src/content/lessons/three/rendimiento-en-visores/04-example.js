// Estrategia adaptativa: mide y ajusta la escala entre sesiones
let escala = 1.0;

renderer.xr.addEventListener('sessionstart', () => {
  renderer.xr.setFoveation(1.0);
});

function medirYAjustar(msMedios) {
  const objetivo = 11.1;   // 90 Hz
  if (msMedios > objetivo * 0.9 && escala > 0.7) {
    escala = Math.max(0.7, escala - 0.1);
    renderer.xr.setFramebufferScaleFactor(escala);
    // Requiere reiniciar la sesion para que surta efecto
  }
}
