document.querySelectorAll('.tarjeta').forEach((tarjeta) => {
  const tl = gsap.timeline({ paused: true });
  tl.to(tarjeta.querySelector('.imagen'), { scale: 1.08, duration: 0.4, ease: 'power2.out' })
    .to(tarjeta.querySelector('.pie'), { y: 0, autoAlpha: 1, duration: 0.3 }, '<0.05');

  tarjeta.addEventListener('mouseenter', () => tl.timeScale(1).play());
  tarjeta.addEventListener('mouseleave', () => tl.timeScale(1.8).reverse());
});
