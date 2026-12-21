function intro(q) {
  const tl = gsap.timeline();
  tl.from(q('.velo'), { autoAlpha: 1, duration: 0.9 })
    .from(q('.logo'), { scale: 0.8, autoAlpha: 0, duration: 0.6 }, '-=0.3');
  return tl;
}

function cuerpo(q) {
  const tl = gsap.timeline();
  tl.from(q('.titular'), { y: 40, autoAlpha: 0, duration: 0.7 })
    .from(q('.parrafo'), { y: 24, autoAlpha: 0, duration: 0.7 }, '<0.15')
    .from(q('.imagen'), { scale: 1.1, autoAlpha: 0, duration: 1 }, '<');
  return tl;
}

function cierre(q) {
  const tl = gsap.timeline();
  tl.from(q('.boton'), { scale: 0.85, autoAlpha: 0, duration: 0.5, ease: 'back.out(1.7)' })
    .from(q('.nota'), { autoAlpha: 0, duration: 0.4 }, '<0.1');
  return tl;
}

export function construir(raiz) {
  const q = gsap.utils.selector(raiz);
  const maestra = gsap.timeline({ defaults: { ease: 'power2.out' } });

  maestra
    .add(intro(q))
    .add(cuerpo(q), '-=0.2')
    .add(cierre(q), '+=0.3');

  return maestra;
}
