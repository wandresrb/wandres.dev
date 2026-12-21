const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

ScrollTrigger.create({
  trigger: ".carril",
  pin: true,
  scrub: 1,
  end: "+=3000",
  snap: reduce ? false : { snapTo: 1 / 4, duration: { min: 0.2, max: 0.6 } },
});
