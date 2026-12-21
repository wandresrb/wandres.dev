function cambiarDuracion(anim, nueva) {
  const t = anim.effect.getComputedTiming();
  const fraccion = anim.currentTime / t.endTime;
  anim.effect.updateTiming({ duration: nueva });
  const t2 = anim.effect.getComputedTiming();
  anim.currentTime = fraccion * t2.endTime;
}
