export function construirIntro(raiz) {
  const q = gsap.utils.selector(raiz);
  const tl = gsap.timeline({ paused: true, defaults: { duration: 0.7, ease: 'power2.out' } });

  tl.addLabel('inicio')
    .from(q('.velo'), { autoAlpha: 1, duration: 1 })
    .addLabel('contenidoVisible')
    .from(q('.titular'), { y: 40, autoAlpha: 0 })
    .from(q('.texto'), { y: 24, autoAlpha: 0 }, '<0.15')
    .addLabel('listo');

  return tl;
}
