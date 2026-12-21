const mm = gsap.matchMedia();

mm.add(
  {
    normal: "(prefers-reduced-motion: no-preference)",
    reducido: "(prefers-reduced-motion: reduce)",
  },
  (contexto) => {
    const { normal } = contexto.conditions;
    const split = SplitText.create(".titular", { type: "words, chars" });

    gsap.from(normal ? split.chars : split.words, {
      yPercent: normal ? 110 : 0,
      autoAlpha: 0,
      duration: normal ? 0.7 : 0.3,
      stagger: normal ? 0.02 : 0.04,
      ease: "power3.out",
    });

    return () => split.revert();
  }
);

