// Revelado de una sola vez: dividir, animar, revertir
SplitText.create(".titular", {
  type: "words",
  onSplit: (self) =>
    gsap.from(self.words, {
      yPercent: 110,
      autoAlpha: 0,
      stagger: 0.04,
      duration: 0.6,
      scrollTrigger: { trigger: ".titular", start: "top 80%", once: true },
      onComplete: () => self.revert(),
    }),
});
