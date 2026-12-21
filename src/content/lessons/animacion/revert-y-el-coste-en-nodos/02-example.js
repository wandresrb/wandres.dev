const split = SplitText.create(".titular", { type: "chars" });

gsap.from(split.chars, {
  yPercent: 110,
  autoAlpha: 0,
  stagger: 0.02,
  duration: 0.6,
  onComplete: () => split.revert(),  // el texto vuelve a ser texto
});
