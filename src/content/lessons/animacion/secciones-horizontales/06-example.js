gsap.from(".panel-3 .titular", {
  autoAlpha: 0,
  x: 80,
  duration: 0.6,
  scrollTrigger: {
    trigger: ".panel-3 .titular",
    containerAnimation: carril,
    start: "left 70%",
    end: "left 30%",
    toggleActions: "play none none reverse",
  },
});
