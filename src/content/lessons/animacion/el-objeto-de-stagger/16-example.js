gsap.from('.item', {
  autoAlpha: 0,
  duration: 0.4,
  stagger: {
    each: 0.08,
    onStart() {
      // Se dispara una vez por elemento, cuando le toca a el.
      this.targets()[0].classList.add('activo');
    },
  },
});
