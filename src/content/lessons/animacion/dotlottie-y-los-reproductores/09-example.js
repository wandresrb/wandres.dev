const animacion = lottie.loadAnimation({
  container: document.querySelector("#caja"),
  renderer: "canvas",
  loop: true,
  autoplay: true,
  path: "/animaciones/carga.json",
  rendererSettings: {
    // Limita la densidad: en moviles de gama alta ahorra hasta un 80% de pixeles.
    dpr: Math.min(window.devicePixelRatio, 2),
    clearCanvas: true,
    preserveAspectRatio: "xMidYMid meet",
  },
});

// Reduce la calidad de las curvas y los degradados. Notable en animaciones
// pequenas, invisible por debajo de 200 pixeles de lado.
lottie.setQuality("low");
