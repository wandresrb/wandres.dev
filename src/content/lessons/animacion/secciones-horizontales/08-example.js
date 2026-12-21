const carril = gsap.to(paneles, {
  xPercent: -100 * (paneles.length - 1),
  ease: "none",
  scrollTrigger: {
    trigger: ".escena",
    pin: true,
    scrub: 1,
    invalidateOnRefresh: true,
    end: () => "+=" + document.querySelector(".carril").offsetWidth,
  },
});
