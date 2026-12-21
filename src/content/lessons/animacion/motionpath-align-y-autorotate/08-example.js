let tween = crearRecorrido();

window.addEventListener("resize", () => {
  const p = tween.progress();
  tween.progress(0).kill();
  tween = crearRecorrido();
  tween.progress(p);
});

function crearRecorrido() {
  return gsap.to(".nave", {
    duration: 5,
    ease: "none",
    repeat: -1,
    motionPath: { path: "#ruta", align: "#ruta", alignOrigin: [0.5, 0.5], autoRotate: true },
  });
}
