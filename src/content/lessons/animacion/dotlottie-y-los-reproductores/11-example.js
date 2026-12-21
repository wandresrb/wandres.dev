function reproducirSoloVisible(elemento, animacion) {
  const observador = new IntersectionObserver(
    ([entrada]) => (entrada.isIntersecting ? animacion.play() : animacion.pause()),
    { threshold: 0.01 }
  );
  observador.observe(elemento);
  return () => observador.disconnect();
}
