gsap.from(".parrafo", {
  autoAlpha: 0,
  y: 24,
  duration: 0.5,
  stagger: 0.08,
  scrollTrigger: { trigger: ".articulo", start: "top 75%", once: true },
});
