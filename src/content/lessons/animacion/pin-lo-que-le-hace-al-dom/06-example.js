// MAL: se anima el mismo elemento que se fija
ScrollTrigger.create({ trigger: ".panel", pin: ".panel", end: "+=600" });
gsap.to(".panel", { scale: 1.2, scrollTrigger: { /* ... */ } });

// BIEN: se fija el contenedor, se anima el contenido
ScrollTrigger.create({ trigger: ".panel", pin: true, end: "+=600" });
gsap.to(".panel .contenido", {
  scale: 1.2,
  scrollTrigger: { trigger: ".panel", start: "top top", end: "+=600", scrub: true },
});
