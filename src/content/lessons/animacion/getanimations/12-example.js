function animarUnico(el, id, keyframes, opciones) {
  for (const a of el.getAnimations()) {
    if (a.id === id) a.cancel();
  }
  return el.animate(keyframes, { ...opciones, id });
}
