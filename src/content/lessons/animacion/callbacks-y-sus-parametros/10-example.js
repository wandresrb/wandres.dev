gsap.to({}, {
  duration: 1,
  ease: 'back.out(1.8)',
  onUpdate() {
    // progress va 0 -> 1 lineal; ratio sigue la curva y se pasa de 1.
    dibujar(this.progress(), this.ratio);
  },
});
