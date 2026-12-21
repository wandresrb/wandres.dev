const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".panel",
    start: "top top",
    end: "+=2000", // 2000px de scroll para toda la timeline
    scrub: true,
  },
});

tl.to(".titulo", { yPercent: -50, duration: 1 })   // primer 20%
  .to(".fondo", { scale: 1.4, duration: 3 })       // 60% central
  .to(".pie", { autoAlpha: 1, duration: 1 });      // ultimo 20%
