// Los cuatro valores que cubren el 90% de los casos reales
gsap.from(".tarjeta", {
  autoAlpha: 0,
  y: 40,
  scrollTrigger: {
    trigger: ".tarjeta",
    start: "top 85%",   // el borde de arriba llega al 85% de la pantalla
    end: "bottom 15%",  // el borde de abajo llega al 15% de la pantalla
  },
});
