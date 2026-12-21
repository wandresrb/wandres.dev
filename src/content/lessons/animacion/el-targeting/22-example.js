const proxy = { volumen: 1 };

gsap.to(proxy, {
  volumen: 0,
  duration: 0.8,
  onUpdate: () => nodoDeGanancia.gain.setValueAtTime(proxy.volumen, ctx.currentTime),
});
