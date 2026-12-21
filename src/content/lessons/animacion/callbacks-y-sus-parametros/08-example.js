gsap.to('.item', {
  x: 200,
  duration: 1,
  onUpdate() {
    // this es el tween.
    console.log(this.progress().toFixed(2), this.ratio.toFixed(3));
  },
});
