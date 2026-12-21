// Un destello corto que viaja por todo el contorno
gsap.fromTo(
  "#circuito",
  { drawSVG: "0% 5%" },
  { drawSVG: "95% 100%", duration: 2, ease: "none", repeat: -1 }
);
