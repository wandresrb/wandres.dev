const mm = gsap.matchMedia();

mm.add("(min-width: 768px)", () => {
  const split = SplitText.create(".titular", { type: "chars" });
  gsap.from(split.chars, { yPercent: 110, stagger: 0.02 });
  // Sin return: el contexto revierte la division al salir de la condicion
});
