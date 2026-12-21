const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {
  const smoother = ScrollSmoother.create({
    smooth: 0.6,          // moderado, no 2
    effects: true,
    smoothTouch: false,   // en tactil, nada
    normalizeScroll: false,
  });
  return () => smoother.kill();
});
