const mm = gsap.matchMedia();

mm.add(
  {
    normal: "(prefers-reduced-motion: no-preference)",
    reducido: "(prefers-reduced-motion: reduce)",
  },
  (contexto) => {
    const { normal } = contexto.conditions;

    gsap.from(".tarjeta", {
      autoAlpha: 0,
      y: normal ? 48 : 0,
      scale: normal ? 0.94 : 1,
      duration: normal ? 0.7 : 0.25,
      stagger: normal ? 0.08 : 0.03,
      ease: "power2.out",
      scrollTrigger: { trigger: ".rejilla", start: "top 80%", once: true },
    });

    if (normal) {
      gsap.to(".fondo", {
        yPercent: -25,
        ease: "none",
        scrollTrigger: { trigger: ".seccion", scrub: 1, start: "top bottom", end: "bottom top" },
      });
    }
  }
);
