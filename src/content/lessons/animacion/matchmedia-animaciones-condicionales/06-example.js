const mm = gsap.matchMedia();
const corte = 900;

mm.add(
  {
    esEscritorio: `(min-width: ${corte}px)`,
    esMovil: `(max-width: ${corte - 1}px)`,
    reduceMovimiento: "(prefers-reduced-motion: reduce)",
  },
  (contexto) => {
    const { esEscritorio, esMovil, reduceMovimiento } = contexto.conditions;

    gsap.to(".tarjeta", {
      rotation: esEscritorio ? 360 : 180,
      duration: reduceMovimiento ? 0 : 2,
    });

    if (esEscritorio) {
      ScrollTrigger.create({ trigger: ".escena", pin: true, end: "+=2000", scrub: 1 });
    }

    if (esMovil) {
      gsap.from(".tarjeta", { autoAlpha: 0, stagger: 0.06 });
    }
  }
);
