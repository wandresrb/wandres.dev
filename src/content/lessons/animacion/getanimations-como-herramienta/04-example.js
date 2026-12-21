// Pausa todo donde esté.
const pausarTodo = () => document.getAnimations().forEach((a) => a.pause());

// Lleva todo a un instante concreto del ciclo. 0 es el principio, 1 el final.
function congelarEn(fraccion = 1) {
  for (const a of document.getAnimations()) {
    const t = a.effect.getComputedTiming();
    const finitas = Number.isFinite(t.activeDuration);
    a.currentTime = finitas ? t.activeDuration * fraccion : t.duration * fraccion;
    a.pause();
  }
}

// Termina lo finito y cancela lo infinito: el estado de reposo real.
function estabilizar() {
  for (const a of document.getAnimations()) {
    const t = a.effect.getComputedTiming();
    if (Number.isFinite(t.activeDuration)) a.finish();
    else a.cancel();
  }
}
