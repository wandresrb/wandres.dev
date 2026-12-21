// Radiografia completa de las animaciones de un elemento.
for (const a of el.getAnimations()) {
  console.log({
    tipo: a.constructor.name,          // Animation | CSSAnimation | CSSTransition
    estado: a.playState,               // idle | running | paused | finished
    tiempo: a.currentTime,
    linea: a.timeline?.constructor.name,
    fotogramas: a.effect.getKeyframes(),
    timing: a.effect.getComputedTiming(),
  });
}
