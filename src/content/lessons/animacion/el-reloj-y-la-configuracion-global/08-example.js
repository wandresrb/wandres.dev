gsap.ticker.add(() => {
  // Avanza a la misma velocidad real sea cual sea el framerate.
  objeto.x += 3 * gsap.ticker.deltaRatio(60);
});
