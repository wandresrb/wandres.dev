ScrollTrigger.create({
  trigger: ".galeria",
  start: "top top",
  // La distancia depende del ancho real del carril, que cambia con el resize
  end: () => "+=" + document.querySelector(".carril").scrollWidth,
  scrub: 1,
  pin: true,
});
