document.addEventListener("visibilitychange", () => {
  document.hidden ? animacion.pause() : animacion.play();
});
