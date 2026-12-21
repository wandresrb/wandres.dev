// 1) Atado a una animacion: la instancia controla ese tween
gsap.from(".tarjeta", {
  y: 40,
  autoAlpha: 0,
  duration: 0.6,
  scrollTrigger: { trigger: ".tarjeta", start: "top 85%" },
});

// 2) Independiente: no controla ninguna animacion, solo avisa
ScrollTrigger.create({
  trigger: ".seccion-oscura",
  start: "top 50%",
  end: "bottom 50%",
  onToggle: (self) => {
    document.body.classList.toggle("tema-oscuro", self.isActive);
  },
});
