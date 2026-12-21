const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ".narracion",
    start: "top top",
    end: "+=3600",
    pin: true,
    scrub: 1,
    snap: { snapTo: "labelsDirectional", duration: { min: 0.25, max: 0.7 } },
  },
});

tl.addLabel("intro")
  .from(".capitulo-1", { autoAlpha: 0, y: 40, duration: 1 })
  .addLabel("desarrollo")
  .from(".capitulo-2", { autoAlpha: 0, y: 40, duration: 1 })
  .addLabel("desenlace")
  .from(".capitulo-3", { autoAlpha: 0, y: 40, duration: 1 })
  .addLabel("final");
