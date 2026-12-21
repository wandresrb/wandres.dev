// Titular corto, entrada por palabras con recorte
SplitText.create("h1", {
  type: "words",
  mask: "words",
  onSplit: (self) =>
    gsap.from(self.words, {
      yPercent: 130,
      duration: 0.6,
      stagger: 0.06,
      ease: "power3.out",
    }),
});
