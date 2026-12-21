// Vector desde el centro del boton hasta el centro del objetivo
const d = MotionPathPlugin.getRelativePosition(
  document.querySelector(".boton"),
  document.querySelector(".objetivo"),
  [0.5, 0.5],   // origen en el elemento de partida
  [0.5, 0.5]    // origen en el elemento de destino
);

gsap.to(".boton", { x: d.x, y: d.y, duration: 0.6 });
