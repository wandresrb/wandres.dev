function porFrame(time, deltaTime, frame) {
  // time      : segundos totales desde que arranco el ticker
  // deltaTime : milisegundos desde el tick anterior
  // frame     : numero de tick, se incrementa en cada uno
  dibujarCanvas(deltaTime);
}

gsap.ticker.add(porFrame);

// Y para quitarlo:
gsap.ticker.remove(porFrame);
