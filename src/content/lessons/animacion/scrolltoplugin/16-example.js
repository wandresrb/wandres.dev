const destino = document.querySelector("#seccion");

gsap.to(window, {
  duration: 0.8,
  scrollTo: { y: destino, offsetY: 72 },
  onComplete: () => {
    destino.setAttribute("tabindex", "-1");
    destino.focus({ preventScroll: true });
  },
});
