gsap.from(".tarjeta", {
  autoAlpha: 0,
  y: 60,
  scrollTrigger: {
    trigger: ".tarjeta",
    start: "top 85%",
    end: "bottom 40%",
    markers: true,
  },
});
