gsap.to(window, {
  duration: 1.2,
  scrollTo: {
    y: "#capitulo-4",
    offsetY: 88,
    autoKill: true,
    onAutoKill: () => document.querySelector("#capitulo-4").classList.remove("destino"),
  },
  ease: "power2.inOut",
});
