// Selecciona el elemento en el panel de elementos y luego, en la consola:
$0.getAnimations({ subtree: true }).map((a) => ({
  nombre: a.animationName ?? a.transitionProperty ?? a.id,
  propiedades: [...new Set(a.effect.getKeyframes().flatMap((k) =>
    Object.keys(k).filter((p) => !["offset", "computedOffset", "easing", "composite"].includes(p))
  ))],
  duracion: a.effect.getComputedTiming().duration,
  estado: a.playState,
}));
