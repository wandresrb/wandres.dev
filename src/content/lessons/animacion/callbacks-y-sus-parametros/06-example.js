gsap.to('.item', {
  x: 200,
  duration: 1,
  callbackScope: miComponente,
  onComplete() { this.terminado = true; },
});
