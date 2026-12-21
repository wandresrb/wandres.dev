const ctx = gsap.context(() => {
  const split = SplitText.create(".titular", { type: "lines", mask: "lines" });
  gsap.from(split.lines, { yPercent: 100, stagger: 0.1, duration: 0.8 });
}, contenedor);

// Al desmontar el componente:
ctx.revert();   // revierte la animacion Y la division, en una sola llamada
