gsap.to({}, {
  duration: 1,
  ease: 'elastic.out(1, 0.4)',
  onUpdate() {
    // this.ratio puede pasar de 1: eso es el rebote.
    pintarBarra(this.ratio);
  },
});
