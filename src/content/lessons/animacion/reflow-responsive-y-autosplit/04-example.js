// MAL: la animacion se crea fuera y apunta a elementos que dejaran de existir
const split = SplitText.create(".titular", { type: "lines", autoSplit: true });
gsap.from(split.lines, { yPercent: 100, stagger: 0.1 });

// MAL: dentro de onSplit pero sin return. No hay limpieza ni sincronizacion
SplitText.create(".titular", {
  type: "lines",
  autoSplit: true,
  onSplit(self) {
    gsap.from(self.lines, { yPercent: 100, stagger: 0.1 });
  },
});

// BIEN
SplitText.create(".titular", {
  type: "lines",
  autoSplit: true,
  onSplit: (self) => gsap.from(self.lines, { yPercent: 100, stagger: 0.1 }),
});
