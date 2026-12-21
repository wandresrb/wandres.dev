document.fonts.ready.then(() => {
  const split = SplitText.create(".titular", { type: "lines" });

  gsap.from(split.lines, { yPercent: 100, autoAlpha: 0, stagger: 0.1 });

  let anchoAnterior = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === anchoAnterior) return; // ignorar cambios de alto
    anchoAnterior = window.innerWidth;
    split.split({ type: "lines" });                  // rehace la division
  });
});
