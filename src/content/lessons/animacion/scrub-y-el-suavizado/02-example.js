const tl = gsap.timeline({
  defaults: { ease: "none" },   // regla practica para todo scrub
  scrollTrigger: {
    trigger: ".escena",
    start: "top top",
    end: "+=2400",
    scrub: true,
    pin: true,
  },
});

tl.to(".capa-fondo", { yPercent: -20, duration: 3 })
  .to(".capa-media", { yPercent: -45, duration: 3 }, 0)
  .to(".capa-frente", { yPercent: -80, duration: 3 }, 0)
  .to(".titulo", { autoAlpha: 0, duration: 1 }, 1.5);
