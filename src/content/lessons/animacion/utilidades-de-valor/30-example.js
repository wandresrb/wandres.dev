const procesar = gsap.utils.pipe(
  gsap.utils.clamp(0, 100),
  gsap.utils.snap(5),
);

procesar(8);     // 10
procesar(-30);   // 0
procesar(250);   // 100
