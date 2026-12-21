function entradaDeCabecera(raiz) {
  const q = gsap.utils.selector(raiz);
  const tl = gsap.timeline({ defaults: { duration: 0.8, ease: 'power2.out' } });

  tl.from(q('.logo'),    { autoAlpha: 0, duration: 0.6 })
    .from(q('.titular'), { y: 40, autoAlpha: 0 })
    .from(q('.texto'),   { y: 24, autoAlpha: 0 })
    .from(q('.boton'),   { scale: 0.8, autoAlpha: 0, ease: 'back.out(1.6)' });

  return tl;
}
