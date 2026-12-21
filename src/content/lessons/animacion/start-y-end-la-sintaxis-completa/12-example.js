gsap.from(".hero-imagen", {
  scale: 1.3,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero-imagen",
    start: "clamp(top bottom)",
    end: "clamp(bottom top)",
    scrub: true,
  },
});
