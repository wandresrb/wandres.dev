const secciones = gsap.utils.toArray(".seccion");
let actual = 0;
let animando = false;

gsap.set(secciones, { autoAlpha: 0 });
gsap.set(secciones[0], { autoAlpha: 1 });

function ir(indice) {
  if (animando || indice < 0 || indice >= secciones.length) return;
  animando = true;

  gsap.to(secciones[actual], { autoAlpha: 0, duration: 0.5 });
  gsap.fromTo(
    secciones[indice],
    { autoAlpha: 0, yPercent: indice > actual ? 12 : -12 },
    {
      autoAlpha: 1,
      yPercent: 0,
      duration: 0.6,
      ease: "power2.out",
      onComplete: () => {
        actual = indice;
        animando = false;
      },
    }
  );
}

Observer.create({
  target: window,
  type: "wheel,touch,pointer",
  wheelSpeed: -1,
  onDown: () => ir(actual - 1),
  onUp: () => ir(actual + 1),
  tolerance: 12,
  preventDefault: true,
});
