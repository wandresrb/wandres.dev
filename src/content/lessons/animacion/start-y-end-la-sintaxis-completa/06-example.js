// Barra de progreso de toda la pagina, sin elemento disparador
gsap.to(".barra-progreso", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: { start: 0, end: "max", scrub: true },
});
