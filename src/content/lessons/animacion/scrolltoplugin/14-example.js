const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

gsap.to(window, {
  duration: reduce ? 0 : 0.8,
  scrollTo: { y: "#seccion", offsetY: 72 },
  ease: "power2.inOut",
});
