function montar(raiz) {
  const q = gsap.utils.selector(raiz);

  gsap.from(q('.tarjeta__titulo'), { y: 20, autoAlpha: 0, duration: 0.5 });
  gsap.from(q('.tarjeta__texto'), { y: 12, autoAlpha: 0, duration: 0.5, delay: 0.1 });
}
